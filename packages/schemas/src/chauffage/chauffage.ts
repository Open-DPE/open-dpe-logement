import * as z from "zod";
import type { Context } from "../context.js";
import type { Override, EnumValues } from "../utils.js";
import {
	ParseError,
	capture,
	checkNestedReferences,
	checkReferences,
	parseAll,
} from "../issues.js";

import { EmetteurSchema, parseEmetteur } from "./chauffage.emetteur.js";

import {
	type Cascade,
	CascadeSchema,
	parseCascade,
	serializeCascade,
} from "./chauffage.cascade.js";

import {
	type Installation,
	InstallationSchema,
	parseInstallation,
} from "./chauffage.installation.js";

export const TauxCharge = {
	"5": 5,
	"15": 15,
	"25": 25,
	"35": 35,
	"45": 45,
	"55": 55,
	"65": 65,
	"75": 75,
	"85": 85,
	"95": 95,
} as const;

export type TauxCharge = EnumValues<typeof TauxCharge>;

export const TypeChauffage = {
	central: "central",
	divise: "divise",
} as const;

export type TypeChauffage = EnumValues<typeof TypeChauffage>;

export const ChauffageSchema = z
	.object({
		emetteurs: z.array(EmetteurSchema).meta({ title: "Émetteurs" }),
		cascades: z.array(CascadeSchema).meta({ title: "Cascades" }),
		installations: z
			.array(InstallationSchema)
			.min(1)
			.meta({ title: "Installations" }),
	})
	.meta({ title: "Chauffage" });

export type ChauffageSchema = z.infer<typeof ChauffageSchema>;

export type Chauffage = Override<
	ChauffageSchema,
	{
		cascades: Cascade[];
		installations: Installation[];
	}
>;

/**
 * Règles :
 * - Unicité des références des émetteurs, cascades, installations et systèmes
 *
 * @throws {ParseError}
 */
export const parseChauffage = (
	val: ChauffageSchema,
	ctx: Context,
): Chauffage => {
	const { issues, path } = ctx;

	// Contrôlée avant les liaisons : `bind` retient la première entité trouvée.
	(["emetteurs", "cascades", "installations"] as const).forEach((nom) =>
		checkReferences({ entities: val[nom], issues, path: [...path, nom] }),
	);
	checkNestedReferences({
		collections: val.installations.map((installation, index) => ({
			entities: installation.systemes,
			path: [...path, "installations", index, "systemes"],
		})),
		issues,
	});

	const emetteurs = parseAll(val.emetteurs, (emetteur, index) =>
		parseEmetteur(emetteur, { ...ctx, path: [...path, "emetteurs", index] }),
	);

	// Cascades et installations sont normalisées indépendamment, pour
	// enregistrer l'ensemble des issues en une passe.
	const cascades = capture(() =>
		parseAll(val.cascades, (cascade, index) =>
			parseCascade(cascade, { ...ctx, path: [...path, "cascades", index] }),
		),
	);

	const installations = capture(() =>
		parseAll(val.installations, (installation, index) =>
			parseInstallation(installation, {
				...ctx,
				emetteurs,
				path: [...path, "installations", index],
			}),
		),
	);

	if (!cascades || !installations) throw new ParseError();

	return { emetteurs, cascades, installations };
};

export const serializeChauffage = (data: Chauffage): ChauffageSchema => ({
	emetteurs: data.emetteurs,
	cascades: data.cascades.map(serializeCascade),
	installations: data.installations.map((installation) =>
		InstallationSchema.parse(installation),
	),
});
