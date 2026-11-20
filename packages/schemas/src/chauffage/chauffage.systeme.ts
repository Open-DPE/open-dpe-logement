import * as z from "zod";
import type { Context } from "../context.js";
import type { Override, EnumValues } from "../utils.js";
import { reference, description } from "../common/common.js";

import {
	ISSUE_CODES,
	ParseError,
	addIssue,
	bind,
	parseAll,
} from "../issues.js";

import {
	type Emetteur,
	TemperatureDistributionSchema,
} from "./chauffage.emetteur.js";

import {
	type GenerateurChauffage,
	type Chaudiere,
	type PoeleBouilleur,
	type GenerateurAirChaud,
	type Pac,
	type ReseauUrbain,
	type GenerateurInconnu,
	type PacGeothermique,
	type PoeleOuInsert,
	type RadiateurGaz,
	type EmetteurElectrique,
	type PacAerothermique,
	isGenerateurChauffage,
	isChaudiere,
	isPoeleBouilleur,
	isGenerateurAirChaud,
	isPac,
	isReseauUrbain,
	isGenerateurInconnu,
	isPacGeothermique,
	isPoeleOuInsert,
	isRadiateurGaz,
	isEmetteurElectrique,
	isPacAerothermique,
} from "../generateur/index.js";

export const TypeDistribution = {
	hydraulique: "hydraulique",
	aeraulique: "aeraulique",
} as const;

export const TypeDistributionSchema = z
	.enum(TypeDistribution)
	.meta({ title: "Type de distribution" });

export type TypeDistribution = EnumValues<typeof TypeDistribution>;

export const TypeEmission = {
	radiateur: "radiateur",
	air_souffle: "air_souffle",
	plancher_chauffant: "plancher_chauffant",
	plafond_chauffant: "plafond_chauffant",
} as const;

export type TypeEmission = EnumValues<typeof TypeEmission>;

export const Role = {
	base: "base",
	releve: "releve",
	appoint: "appoint",
} as const;

export type Role = EnumValues<typeof Role>;

const EmissionSchema = z.object({
	reference_emetteur: reference.meta({
		title: "Référence interne de l'émetteur",
	}),
});

export type EmissionSchema = z.infer<typeof EmissionSchema>;
export type Emission = EmissionSchema & { emetteur: Emetteur };

const _ReseauSchema = z.object({
	type_distribution: TypeDistributionSchema,
	temperature_distribution: TemperatureDistributionSchema.nullable(),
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

const ReseauHydrauliqueSchema = _ReseauSchema.extend({
	type_distribution: TypeDistributionSchema.extract([
		TypeDistribution.hydraulique,
	]),
	emissions: z.array(EmissionSchema).min(1),
});

export type ReseauHydrauliqueSchema = z.infer<typeof ReseauHydrauliqueSchema>;
export type ReseauHydraulique = Override<
	ReseauHydrauliqueSchema,
	{ emissions: Emission[] }
>;

const ReseauAerauliqueSchema = _ReseauSchema
	.omit({
		temperature_distribution: true,
		circulateur_externe: true,
	})
	.extend({
		type_distribution: TypeDistributionSchema.extract([
			TypeDistribution.aeraulique,
		]),
	});

export type ReseauAerauliqueSchema = z.infer<typeof ReseauAerauliqueSchema>;
export type ReseauAeraulique = ReseauAerauliqueSchema;

const ReseauSchema = z.discriminatedUnion("type_distribution", [
	ReseauHydrauliqueSchema,
	ReseauAerauliqueSchema,
]);

export type ReseauSchema = z.infer<typeof ReseauSchema>;
export type Reseau = ReseauHydraulique | ReseauAeraulique;

const _SystemeSchema = z.object({
	reference,
	description,
	reference_generateur: reference.meta({
		title: "Référence interne du générateur",
	}),
	reseau: ReseauSchema.nullable(),
});

const SystemeHydrauliqueSchema = _SystemeSchema.extend({
	reseau: ReseauHydrauliqueSchema.meta({ title: "Réseau" }),
});

export type SystemeHydrauliqueSchema = z.infer<typeof SystemeHydrauliqueSchema>;
export type SystemeHydraulique = Override<
	SystemeHydrauliqueSchema,
	{ generateur: GenerateurChauffageHydraulique; reseau: ReseauHydraulique }
>;

const SystemeAerauliqueSchema = _SystemeSchema.extend({
	reseau: ReseauAerauliqueSchema.meta({ title: "Réseau" }),
});

export type SystemeAerauliqueSchema = z.infer<typeof SystemeAerauliqueSchema>;

export type SystemeAeraulique = Override<
	SystemeAerauliqueSchema,
	{ generateur: GenerateurChauffageAerothermique; reseau: ReseauAeraulique }
>;

const SystemeDiviseSchema = _SystemeSchema.extend({
	reseau: z.null(),
});

export type SystemeDiviseSchema = z.infer<typeof SystemeDiviseSchema>;
export type SystemeDivise = Override<
	SystemeDiviseSchema,
	{ generateur: GenerateurChauffageDivise }
>;

const SystemeCentralSchema = z.union([
	SystemeHydrauliqueSchema,
	SystemeAerauliqueSchema,
]);

export type SystemeCentralSchema = z.infer<typeof SystemeCentralSchema>;
export type SystemeCentral = SystemeHydraulique | SystemeAeraulique;

export const SystemeSchema = z
	.union([SystemeCentralSchema, SystemeDiviseSchema])
	.meta({ title: "Système" });

export type SystemeSchema = z.infer<typeof SystemeSchema>;
export type Systeme = SystemeCentral | SystemeDivise;

export type GenerateurChauffageCentral =
	| Chaudiere
	| PoeleBouilleur
	| GenerateurAirChaud
	| Pac
	| ReseauUrbain
	| GenerateurInconnu;

export type GenerateurChauffageHydraulique =
	| Chaudiere
	| PoeleBouilleur
	| PacGeothermique
	| ReseauUrbain
	| GenerateurInconnu;

export type GenerateurChauffageAerothermique =
	GenerateurAirChaud | PacAerothermique | ReseauUrbain;

export type GenerateurChauffageDivise =
	| PoeleOuInsert
	| GenerateurAirChaud
	| RadiateurGaz
	| EmetteurElectrique
	| PacAerothermique;

export const isSystemeCentral = (value: Systeme): value is SystemeCentral =>
	value.reseau !== null;

export const isSystemeDivise = (value: Systeme): value is SystemeDivise =>
	value.reseau === null;

export const isSystemeHydraulique = (
	value: Systeme,
): value is SystemeHydraulique =>
	isSystemeCentral(value) &&
	value.reseau.type_distribution === TypeDistribution.hydraulique;

export const isSystemeAeraulique = (
	value: Systeme,
): value is SystemeAeraulique =>
	isSystemeCentral(value) &&
	value.reseau.type_distribution === TypeDistribution.aeraulique;

export const isGenerateurChauffageCentral = (
	value: GenerateurChauffage,
): value is GenerateurChauffageCentral =>
	isChaudiere(value) ||
	isPoeleBouilleur(value) ||
	isGenerateurAirChaud(value) ||
	isPac(value) ||
	isReseauUrbain(value) ||
	isGenerateurInconnu(value);

export const isGenerateurChauffageHydraulique = (
	value: GenerateurChauffage,
): value is GenerateurChauffageHydraulique =>
	isChaudiere(value) ||
	isPoeleBouilleur(value) ||
	isPacGeothermique(value) ||
	isReseauUrbain(value) ||
	isGenerateurInconnu(value);

export const isGenerateurChauffageAerothermique = (
	value: GenerateurChauffage,
): value is GenerateurChauffageAerothermique =>
	isGenerateurAirChaud(value) ||
	isPacAerothermique(value) ||
	isReseauUrbain(value);

export const isGenerateurChauffageDivise = (
	value: GenerateurChauffage,
): value is GenerateurChauffageDivise =>
	isPoeleOuInsert(value) ||
	isGenerateurAirChaud(value) ||
	isRadiateurGaz(value) ||
	isEmetteurElectrique(value) ||
	isPacAerothermique(value);

/**
 * Règles :
 * 1. Le générateur référencé doit correspondre à un générateur déclaré.
 * 2. Un émetteur référencé doit correspondre à un émetteur déclaré.
 * 3. Un émetteur ne doit pas être référencé plusieurs fois dans le même système.
 * 4. Un système central doit référencer un générateur de chauffage central.
 * 5. Un système divisé doit référencer un générateur de chauffage divisé.
 * 6. Un système hydraulique doit référencer un générateur compatible.
 * 7. Un système aéraulique doit référencer un générateur compatible.
 * 8. Un système divisé doit référencer un générateur compatible.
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

	if (!isGenerateurChauffage(generateur)) {
		addIssue({
			issues,
			code: ISSUE_CODES.UNPROCESSABLE,
			path: [...path, "reference_generateur"],
			message: "Le générateur référencé doit être un générateur de chauffage",
		});
		throw new ParseError();
	}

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
	const { reseau } = val;
	switch (reseau.type_distribution) {
		case TypeDistribution.aeraulique: {
			if (!isGenerateurChauffageAerothermique(generateur)) {
				addIssue({
					issues,
					code: ISSUE_CODES.UNPROCESSABLE,
					path: [...path, "reference_generateur"],
					message:
						"Le générateur référencé par le système aéraulique n'est pas un générateur de chauffage aéraulique",
				});
				throw new ParseError();
			}
			return { ...val, generateur, reseau: { ...reseau } };
		}

		case TypeDistribution.hydraulique: {
			if (!isGenerateurChauffageHydraulique(generateur)) {
				addIssue({
					issues,
					code: ISSUE_CODES.UNPROCESSABLE,
					path: [...path, "reference_generateur"],
					message:
						"Le générateur référencé par le système hydraulique n'est pas un générateur de chauffage hydraulique",
				});
				throw new ParseError();
			}
			const references = new Set<string>();
			reseau.emissions.forEach((emission, index) => {
				if (references.has(emission.reference_emetteur)) {
					addIssue({
						issues,
						code: ISSUE_CODES.UNPROCESSABLE,
						path: [...path, "reseau", "emissions", index, "reference_emetteur"],
						message: "L'émetteur est déjà référencé par le réseau",
					});
				}
				references.add(emission.reference_emetteur);
			});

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
