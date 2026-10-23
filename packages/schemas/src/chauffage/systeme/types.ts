import * as z from "zod";
import { id, non_applicable, Consommation } from "../../common/types.js";

import {
	TypeChauffage,
	TemperatureDistribution,
	TypeEmission,
} from "../enums.js";

import {
	Role,
	TauxCharge,
	TypeDistribution,
	TypeProgrammation,
} from "./enums.js";

export const Emission = z.object({
	emetteur_id: id,
});

export const EmissionPerformance = Emission.extend({
	data: z.object({
		type: TypeEmission,
		int: z.number(),
		i0: z.number(),
		ich: z.number(),
		ich1: z.number(),
		ich2: z.number().nullable(),
		re: z.number(),
		rr: z.number(),
		scop: z.number().nullable(),
		tfonc30: z.number().nullable(),
		tfonc100: z.number().nullable(),
	}),
});

export const ReseauBase = z.object({
	type_distribution: TypeDistribution,
	temperature_distribution: TemperatureDistribution.nullable(),
	fluide_frigorigene: z.boolean(),
	circulateur_externe: z.boolean().nullable(),
	niveaux_desservis: z.number().int().min(1),
	isolation: z.boolean().nullable(),
	emissions: z.array(Emission),
});

export const ReseauHydraulique = ReseauBase.extend({
	type_distribution: TypeDistribution.extract([
		TypeDistribution.enum.hydraulique,
	]),
	emissions: z.array(Emission).min(1),
});

export const ReseauAeraulique = ReseauBase.extend({
	type_distribution: TypeDistribution.extract([
		TypeDistribution.enum.aeraulique,
	]),
	temperature_distribution: non_applicable,
	circulateur_externe: non_applicable,
	emissions: z.array(z.never()),
});

export const Reseau = z.union([ReseauHydraulique, ReseauAeraulique]);

export const SystemeBase = z.object({
	id,
	description: z.string(),
	type: TypeChauffage,
	regulation: z.boolean(),
	programmation: TypeProgrammation,
	generateur_id: id,
	reseau: z.union([Reseau, non_applicable]),
});

export const SystemeCentral = SystemeBase.extend({
	type: TypeChauffage.extract([TypeChauffage.enum.central]),
	reseau: Reseau,
});

export const SystemeDivise = SystemeBase.extend({
	type: TypeChauffage.extract([TypeChauffage.enum.divise]),
	reseau: non_applicable,
});

export const Systeme = z.union([SystemeCentral, SystemeDivise]);

export const SystemePerformance = z.intersection(
	Systeme,
	z.object({
		emissions: z.array(EmissionPerformance),
		data: z.object({
			consommations: z.array(Consommation),
			cch: z.number(),
			cch1: z.number(),
			cch2: z.number(),
			caux: z.number(),
			caux_dist: z.number(),
			caux_gen: z.number(),
			pch: z.number(),
			rdim: z.number(),
			fch: z.number(),
			int: z.number(),
			ich: z.number(),
			rd: z.number(),
			re: z.number(),
			rg: z.number(),
			rg1: z.number(),
			rg2: z.number().nullable(),
			rr: z.number(),
			pcircem: z.number(),
			role: Role,
		}),
	}),
);

export type ParTauxCharge<T> = Record<TauxCharge, T>;
export type Systeme = z.infer<typeof Systeme>;
export type SystemePerformance = z.infer<typeof SystemePerformance>;
export type SystemeBase = z.infer<typeof SystemeBase>;
export type SystemeCentral = z.infer<typeof SystemeCentral>;
export type SystemeDivise = z.infer<typeof SystemeDivise>;
export type Emission = z.infer<typeof Emission>;
export type EmissionPerformance = z.infer<typeof EmissionPerformance>;
export type Reseau = z.infer<typeof Reseau>;
export type ReseauBase = z.infer<typeof ReseauBase>;
export type ReseauHydraulique = z.infer<typeof ReseauHydraulique>;
export type ReseauAeraulique = z.infer<typeof ReseauAeraulique>;
