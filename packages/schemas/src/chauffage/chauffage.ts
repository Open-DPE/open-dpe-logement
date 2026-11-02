import * as z from "zod";
import { type Override } from "../utils.js";
import { ParseError, capture, checkReferences, parseAll } from "../issues.js";
import type { Context } from "../context.js";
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

type ChauffageSchema = z.infer<typeof ChauffageSchema>;

export type Chauffage = Override<
	ChauffageSchema,
	{
		cascades: Cascade[];
		installations: Installation[];
	}
>;

/**
 * Règles :
 * - Unicité des références des émetteurs
 *
 * @throws {ParseError}
 */
export const parseChauffage = (
	val: ChauffageSchema,
	ctx: Context,
): Chauffage => {
	const { issues, path } = ctx;

	// Contrôlée avant les liaisons : `bind` retient la première entité trouvée.
	checkReferences({
		entities: val.emetteurs,
		issues,
		path: [...path, "emetteurs"],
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
