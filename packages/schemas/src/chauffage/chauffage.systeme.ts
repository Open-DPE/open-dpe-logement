import * as z from "zod";
import {
	ISSUE_CODES,
	ParseError,
	addIssue,
	bind,
	parseAll,
} from "../issues.js";
import type { Context } from "../context.js";
import { type Override, reference, description } from "../utils.js";

import {
	type Emetteur,
	TemperatureDistribution,
} from "./chauffage.emetteur.js";

import {
	type GenerateurChauffageCentral,
	type GenerateurChauffageDivise,
	isGenerateurChauffageCentral,
	isGenerateurChauffageDivise,
} from "../diagnostic/diagnostic.generateur.js";

export const TypeProgrammation = z
	.enum({
		absent: "absent",
		central_sans_minimum_temperature: "central_sans_minimum_temperature",
		central_avec_minimum_temperature: "central_avec_minimum_temperature",
		central_collectif_sans_detection_presence:
			"central_collectif_sans_detection_presence",
		central_collectif_avec_detection_presence:
			"central_collectif_avec_detection_presence",
		terminal_avec_minimum_temperature: "terminal_avec_minimum_temperature",
		terminal_avec_minimum_temperature_detection_presence:
			"terminal_avec_minimum_temperature_detection_presence",
	})
	.meta({ title: "Type de programmation" });

export const TypeDistribution = z
	.enum({
		hydraulique: "hydraulique",
		aeraulique: "aeraulique",
	})
	.meta({ title: "Type de distribution" });

export type TypeDistribution = z.infer<typeof TypeDistribution>;
export type TypeProgrammation = z.infer<typeof TypeProgrammation>;

const EmissionSchema = z.object({
	reference_emetteur: reference.meta({
		title: "Référence interne de l'émetteur",
	}),
});

type EmissionSchema = z.infer<typeof EmissionSchema>;
export type Emission = EmissionSchema & { emetteur: Emetteur };

const _Reseau = z.object({
	type_distribution: TypeDistribution,
	temperature_distribution: TemperatureDistribution.nullable(),
	fluide_frigorigene: z
		.boolean()
		.meta({ title: "Présence de fluide frigorigène" }),
	circulateur_externe: z
		.boolean()
		.nullable()
		.meta({ title: "Présence de circulateur externe" }),
	niveaux_desservis: z
		.number()
		.int()
		.min(1)
		.meta({ title: "Nombre de niveaux desservis" }),
	isolation: z.boolean().nullable().meta({ title: "Isolation" }),
});

const ReseauHydrauliqueSchema = _Reseau.extend({
	type_distribution: TypeDistribution.extract([
		TypeDistribution.enum.hydraulique,
	]),
	emissions: z
		.array(EmissionSchema)
		.min(1)
		.refine((val) => [...new Set(val)].length === val.length, {
			message: "Emissions dupliquées",
		}),
});

const ReseauAerauliqueSchema = _Reseau
	.omit({
		temperature_distribution: true,
		circulateur_externe: true,
	})
	.extend({
		type_distribution: TypeDistribution.extract([
			TypeDistribution.enum.aeraulique,
		]),
		emissions: z.tuple([]),
	});

const Reseau = z.discriminatedUnion("type_distribution", [
	ReseauHydrauliqueSchema,
	ReseauAerauliqueSchema,
]);

type ReseauHydrauliqueSchema = z.infer<typeof ReseauHydrauliqueSchema>;
type ReseauAerauliqueSchema = z.infer<typeof ReseauAerauliqueSchema>;

const _Systeme = z.object({
	reference,
	description,
	regulation: z.boolean().meta({ title: "Présence d'une régulation" }),
	programmation: TypeProgrammation,
	reference_generateur: reference.meta({
		title: "Référence interne du générateur",
	}),
	reseau: Reseau.nullable(),
});

const SystemeCentralSchema = _Systeme.extend({
	reseau: Reseau.meta({ title: "Réseau" }),
});

const SystemeDiviseSchema = _Systeme.extend({
	reseau: z.null(),
});

export const SystemeSchema = z
	.union([SystemeCentralSchema, SystemeDiviseSchema])
	.meta({ title: "Système" });

type SystemeSchema = z.infer<typeof SystemeSchema>;
type SystemeCentralSchema = z.infer<typeof SystemeCentralSchema>;
type SystemeDiviseSchema = z.infer<typeof SystemeDiviseSchema>;

export type Systeme = SystemeCentral | SystemeDivise;

export type SystemeCentral = Override<
	SystemeCentralSchema,
	{ generateur: GenerateurChauffageCentral; reseau: Reseau }
>;

export type SystemeDivise = SystemeDiviseSchema & {
	generateur: GenerateurChauffageDivise;
};

export type Reseau = ReseauHydraulique | ReseauAeraulique;

export type ReseauHydraulique = Override<
	ReseauHydrauliqueSchema,
	{ emissions: Emission[] }
>;

export type ReseauAeraulique = Override<
	ReseauAerauliqueSchema,
	{ emissions: [] }
>;

export const isSystemeCentral = (value: Systeme): value is SystemeCentral =>
	value.reseau !== null;

export const isSystemeDivise = (value: Systeme): value is SystemeDivise =>
	value.reseau === null;

export const isReseauHydraulique = (
	value: Reseau,
): value is ReseauHydraulique =>
	value.type_distribution === TypeDistribution.enum.hydraulique;

export const isReseauAeraulique = (value: Reseau): value is ReseauAeraulique =>
	value.type_distribution === TypeDistribution.enum.aeraulique;

/**
 * Règles :
 * 1. Le générateur référencé doit correspondre à un générateur déclaré.
 * 2. Un émetteur référencé doit correspondre à un émetteur déclaré.
 * 3. Un système central doit référencer un générateur de chauffage central.
 * 4. Un système divisé doit référencer un générateur de chauffage divisé.
 *
 * @throws {ParseError}
 */
export const parseSysteme = (
	val: SystemeSchema,
	ctx: Context & { emetteurs: readonly Emetteur[] },
): Systeme => {
	const { emetteurs, generateurs, issues, path } = ctx;

	const generateur = bind({
		entities: generateurs,
		reference: val.reference_generateur,
		issues,
		path: [...path, "reference_generateur"],
		message: "Le générateur référencé n'existe pas",
	});

	// Système divisé
	if (!val.reseau) {
		if (!isGenerateurChauffageDivise(generateur)) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "reference_generateur"],
				message:
					"Le générateur référencé par le système divisé n'est pas un générateur de chauffage divisé",
			});
			throw new ParseError();
		}

		return { ...val, generateur, reseau: null };
	}

	// Système central
	if (!isGenerateurChauffageCentral(generateur)) {
		addIssue({
			issues,
			code: ISSUE_CODES.UNPROCESSABLE,
			path: [...path, "reference_generateur"],
			message:
				"Le générateur référencé par le système central n'est pas un générateur de chauffage central",
		});
		throw new ParseError();
	}

	const { reseau } = val;
	switch (reseau.type_distribution) {
		case TypeDistribution.enum.aeraulique:
			return { ...val, generateur, reseau: { ...reseau, emissions: [] } };

		case TypeDistribution.enum.hydraulique: {
			const emissions = parseAll(reseau.emissions, (emission, index) => ({
				...emission,
				emetteur: bind({
					entities: emetteurs,
					reference: emission.reference_emetteur,
					issues,
					path: [...path, "reseau", "emissions", index, "reference_emetteur"],
					message: "L'émetteur référencé n'existe pas",
				}),
			}));

			return { ...val, generateur, reseau: { ...reseau, emissions } };
		}
	}
};
