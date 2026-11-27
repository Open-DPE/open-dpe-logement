import * as z from "zod";
import { type Override, type EnumValues, parseSchema } from "../utils.js";
import { reference, description } from "../common/common.js";

import {
	type Context,
	checkEntityExists,
	checkUniqueItems,
	findEntity,
} from "../parser.js";

import {
	type Emetteur,
	TemperatureDistribution,
} from "./chauffage.emetteur.js";

import {
	type GenerateurChauffage,
	type GenerateurChauffageDto,
	type Chaudiere,
	type ChaudiereDto,
	type PoeleBouilleur,
	type PoeleBouilleurDto,
	type GenerateurAirChaud,
	type GenerateurAirChaudDto,
	type Pac,
	type PacDto,
	type ReseauUrbain,
	type ReseauUrbainDto,
	type GenerateurInconnu,
	type GenerateurInconnuDto,
	type PacGeothermique,
	type PacGeothermiqueDto,
	type PoeleOuInsert,
	type PoeleOuInsertDto,
	type RadiateurGaz,
	type RadiateurGazDto,
	type EmetteurElectrique,
	type EmetteurElectriqueDto,
	type PacAerothermique,
	type PacAerothermiqueDto,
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

const EmissionDto = z.object({
	reference_emetteur: reference.meta({
		title: "Référence interne de l'émetteur",
	}),
});

export type EmissionDto = z.infer<typeof EmissionDto>;
export type Emission = EmissionDto & { emetteur: Emetteur };

const ReseauBaseDto = z.object({
	type_distribution: z
		.enum(TypeDistribution)
		.meta({ title: "Type de distribution" }),
	temperature_distribution: z
		.enum(TemperatureDistribution)
		.nullable()
		.meta({ title: "Température de distribution" }),
	fluide_frigorigene: z
		.boolean()
		.meta({ title: "Présence de fluide frigorigène" }),
	circulateur_externe: z
		.boolean()
		.nullable()
		.meta({ title: "Présence d'un circulateur externe" }),
	niveaux_desservis: z
		.number()
		.int()
		.min(1)
		.meta({ title: "Nombre de niveaux desservis" }),
	isolation: z.boolean().nullable().meta({ title: "Isolation" }),
});

const ReseauHydrauliqueDto = ReseauBaseDto.extend({
	type_distribution: ReseauBaseDto.shape.type_distribution.extract([
		TypeDistribution.hydraulique,
	]),
	emissions: z
		.array(EmissionDto)
		.min(1)
		.superRefine(checkUniqueItems((item) => item.reference_emetteur))
		.meta({ description: "Émetteurs desservis uniques" }),
});

export type ReseauHydrauliqueDto = z.infer<typeof ReseauHydrauliqueDto>;
export type ReseauHydraulique = Override<
	ReseauHydrauliqueDto,
	{ emissions: Emission[] }
>;

const ReseauAerauliqueDto = ReseauBaseDto.omit({
	temperature_distribution: true,
	circulateur_externe: true,
}).extend({
	type_distribution: ReseauBaseDto.shape.type_distribution.extract([
		TypeDistribution.aeraulique,
	]),
});

export type ReseauAerauliqueDto = z.infer<typeof ReseauAerauliqueDto>;
export type ReseauAeraulique = ReseauAerauliqueDto;

const ReseauDto = z.discriminatedUnion("type_distribution", [
	ReseauHydrauliqueDto,
	ReseauAerauliqueDto,
]);

export type ReseauDto = z.infer<typeof ReseauDto>;
export type Reseau = ReseauHydraulique | ReseauAeraulique;

const SystemeBaseDto = z.object({
	reference,
	description,
	reference_generateur: reference.meta({
		title: "Référence interne du générateur",
	}),
	reseau: ReseauDto.nullable(),
});

const SystemeHydrauliqueDto = SystemeBaseDto.extend({
	reseau: ReseauHydrauliqueDto.meta({ title: "Réseau" }),
});

export type SystemeHydrauliqueDto = z.infer<typeof SystemeHydrauliqueDto>;
export type SystemeHydraulique<
	G extends GenerateurChauffageHydraulique = GenerateurChauffageHydraulique,
> = Override<
	SystemeHydrauliqueDto,
	{ generateur: G; reseau: ReseauHydraulique }
>;

const SystemeAerauliqueDto = SystemeBaseDto.extend({
	reseau: ReseauAerauliqueDto.meta({ title: "Réseau" }),
});

export type SystemeAerauliqueDto = z.infer<typeof SystemeAerauliqueDto>;

export type SystemeAeraulique<
	G extends GenerateurChauffageAerothermique = GenerateurChauffageAerothermique,
> = Override<SystemeAerauliqueDto, { generateur: G; reseau: ReseauAeraulique }>;

const SystemeDiviseDto = SystemeBaseDto.extend({
	reseau: z.null(),
});

export type SystemeDiviseDto = z.infer<typeof SystemeDiviseDto>;
export type SystemeDivise<
	G extends GenerateurChauffageDivise = GenerateurChauffageDivise,
> = Override<SystemeDiviseDto, { generateur: G }>;

const SystemeCentralDto = z.union([
	SystemeHydrauliqueDto,
	SystemeAerauliqueDto,
]);

export type SystemeCentralDto = z.infer<typeof SystemeCentralDto>;
export type SystemeCentral = SystemeHydraulique | SystemeAeraulique;

export const SystemeDto = z
	.union([SystemeCentralDto, SystemeDiviseDto])
	.meta({ title: "Système" });

export type SystemeDto = z.infer<typeof SystemeDto>;
export type Systeme = SystemeCentral | SystemeDivise;

export type GenerateurChauffageCentralDto =
	| ChaudiereDto
	| PoeleBouilleurDto
	| GenerateurAirChaudDto
	| PacDto
	| ReseauUrbainDto
	| GenerateurInconnuDto;

export type GenerateurChauffageCentral =
	| Chaudiere
	| PoeleBouilleur
	| GenerateurAirChaud
	| Pac
	| ReseauUrbain
	| GenerateurInconnu;

export type GenerateurChauffageHydrauliqueDto =
	| ChaudiereDto
	| PoeleBouilleurDto
	| PacGeothermiqueDto
	| ReseauUrbainDto
	| GenerateurInconnuDto;

export type GenerateurChauffageHydraulique =
	| Chaudiere
	| PoeleBouilleur
	| PacGeothermique
	| ReseauUrbain
	| GenerateurInconnu;

export type GenerateurChauffageAerothermiqueDto =
	GenerateurAirChaudDto | PacAerothermiqueDto | ReseauUrbainDto;

export type GenerateurChauffageAerothermique =
	GenerateurAirChaud | PacAerothermique | ReseauUrbain;

export type GenerateurChauffageDiviseDto =
	| PoeleOuInsertDto
	| GenerateurAirChaudDto
	| RadiateurGazDto
	| EmetteurElectriqueDto
	| PacAerothermiqueDto;

export type GenerateurChauffageDivise =
	| PoeleOuInsert
	| GenerateurAirChaud
	| RadiateurGaz
	| EmetteurElectrique
	| PacAerothermique;

export function isSystemeCentral(value: SystemeDto): value is SystemeCentralDto;
export function isSystemeCentral(value: Systeme): value is SystemeCentral;
export function isSystemeCentral(
	value: Systeme | SystemeDto,
): value is SystemeCentral | SystemeCentralDto {
	return value.reseau !== null;
}

export function isSystemeDivise(value: SystemeDto): value is SystemeDiviseDto;
export function isSystemeDivise(value: Systeme): value is SystemeDivise;
export function isSystemeDivise(
	value: Systeme | SystemeDto,
): value is SystemeDivise | SystemeDiviseDto {
	return value.reseau === null;
}

export function isSystemeHydraulique(
	value: SystemeDto,
): value is SystemeHydrauliqueDto;

export function isSystemeHydraulique(
	value: Systeme,
): value is SystemeHydraulique;

export function isSystemeHydraulique(
	value: Systeme | SystemeDto,
): value is SystemeHydraulique | SystemeHydrauliqueDto {
	return (
		isSystemeCentral(value) &&
		value.reseau.type_distribution === TypeDistribution.hydraulique
	);
}

export function isSystemeAeraulique(
	value: SystemeDto,
): value is SystemeAerauliqueDto;

export function isSystemeAeraulique(value: Systeme): value is SystemeAeraulique;

export function isSystemeAeraulique(
	value: Systeme | SystemeDto,
): value is SystemeAeraulique | SystemeAerauliqueDto {
	return (
		isSystemeCentral(value) &&
		value.reseau.type_distribution === TypeDistribution.aeraulique
	);
}

export function isGenerateurChauffageCentral(
	value: GenerateurChauffageDto,
): value is GenerateurChauffageCentralDto;

export function isGenerateurChauffageCentral(
	value: GenerateurChauffage,
): value is GenerateurChauffageCentral;

export function isGenerateurChauffageCentral(
	value: GenerateurChauffage | GenerateurChauffageDto,
): value is GenerateurChauffageCentral | GenerateurChauffageCentralDto {
	return (
		isChaudiere(value) ||
		isPoeleBouilleur(value) ||
		isGenerateurAirChaud(value) ||
		isPac(value) ||
		isReseauUrbain(value) ||
		isGenerateurInconnu(value)
	);
}

export function isGenerateurChauffageHydraulique(
	value: GenerateurChauffageDto,
): value is GenerateurChauffageHydrauliqueDto;

export function isGenerateurChauffageHydraulique(
	value: GenerateurChauffage,
): value is GenerateurChauffageHydraulique;

export function isGenerateurChauffageHydraulique(
	value: GenerateurChauffage | GenerateurChauffageDto,
): value is GenerateurChauffageHydraulique | GenerateurChauffageHydrauliqueDto {
	return (
		isChaudiere(value) ||
		isPoeleBouilleur(value) ||
		isPacGeothermique(value) ||
		isReseauUrbain(value) ||
		isGenerateurInconnu(value)
	);
}

export function isGenerateurChauffageAerothermique(
	value: GenerateurChauffageDto,
): value is GenerateurChauffageAerothermiqueDto;

export function isGenerateurChauffageAerothermique(
	value: GenerateurChauffage,
): value is GenerateurChauffageAerothermique;

export function isGenerateurChauffageAerothermique(
	value: GenerateurChauffage | GenerateurChauffageDto,
): value is
	GenerateurChauffageAerothermique | GenerateurChauffageAerothermiqueDto {
	return (
		isGenerateurAirChaud(value) ||
		isPacAerothermique(value) ||
		isReseauUrbain(value)
	);
}

export function isGenerateurChauffageDivise(
	value: GenerateurChauffageDto,
): value is GenerateurChauffageDiviseDto;

export function isGenerateurChauffageDivise(
	value: GenerateurChauffage,
): value is GenerateurChauffageDivise;

export function isGenerateurChauffageDivise(
	value: GenerateurChauffage | GenerateurChauffageDto,
): value is GenerateurChauffageDivise | GenerateurChauffageDiviseDto {
	return (
		isPoeleOuInsert(value) ||
		isGenerateurAirChaud(value) ||
		isRadiateurGaz(value) ||
		isEmetteurElectrique(value) ||
		isPacAerothermique(value)
	);
}

// L'existence de l'émetteur est contrôlée par le schéma du chauffage.
const parseEmission = (val: EmissionDto, ctx: Context): Emission => {
	const emetteur = findEntity(
		val.reference_emetteur,
		ctx.payload.chauffage.emetteurs,
	);
	return emetteur ? { ...val, emetteur } : z.NEVER;
};

/**
 * @assert référence du générateur pointe vers un générateur existant
 * @assert générateur référencé avec usage chauffage
 * @assert générateur référencé compatible avec le système (divisé, aéraulique ou hydraulique)
 */
export const parseSysteme = (val: SystemeDto, ctx: Context): Systeme => {
	const generateur = checkEntityExists(
		val.reference_generateur,
		ctx.payload.generateurs,
		{
			...ctx,
			path: [...ctx.path, "reference_generateur"],
		},
	);

	if (!generateur) return z.NEVER;

	if (!isGenerateurChauffage(generateur)) {
		ctx.addIssue({
			code: "custom",
			path: [...ctx.path, "reference_generateur"],
			message: "générateur référencé sans usage chauffage",
		});
		return z.NEVER;
	}

	// Système divisé
	if (!val.reseau) {
		if (!isGenerateurChauffageDivise(generateur)) {
			ctx.addIssue({
				code: "custom",
				path: [...ctx.path, "reference_generateur"],
				message: "générateur référencé incompatible avec un système divisé",
			});
			return z.NEVER;
		}

		return { ...val, generateur, reseau: null };
	}

	// Système central
	const { reseau } = val;
	switch (reseau.type_distribution) {
		case TypeDistribution.aeraulique: {
			if (!isGenerateurChauffageAerothermique(generateur)) {
				ctx.addIssue({
					code: "custom",
					path: [...ctx.path, "reference_generateur"],
					message:
						"générateur référencé incompatible avec un système aéraulique",
				});
				return z.NEVER;
			}
			return { ...val, generateur, reseau: { ...reseau } };
		}

		case TypeDistribution.hydraulique: {
			if (!isGenerateurChauffageHydraulique(generateur)) {
				ctx.addIssue({
					code: "custom",
					path: [...ctx.path, "reference_generateur"],
					message:
						"générateur référencé incompatible avec un système hydraulique",
				});
				return z.NEVER;
			}

			return {
				...val,
				generateur,
				reseau: {
					...reseau,
					emissions: reseau.emissions.map((emission, index) =>
						parseEmission(emission, {
							...ctx,
							path: [...ctx.path, "reseau", "emissions", index],
						}),
					),
				},
			};
		}
	}
};

/**
 * Valide un système de chauffage, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseSystemeDto = (val: unknown): SystemeDto =>
	parseSchema(val, SystemeDto);
