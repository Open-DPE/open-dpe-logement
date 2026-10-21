import * as z from "zod";
import { id, non_applicable, Consommation } from "../../common/types.js";
import { TypeGenerateur, EnergieRefroidissement } from "./enums.js";

export const GenerateurBase = z.object({
	id,
	description: z.string(),
	type: TypeGenerateur,
	energie: EnergieRefroidissement,
	annee_installation: z.number().int().nullable(),
	seer: z.number().positive().nullable(),
	reseau_froid_id: z.string().nullable(),
});

export const Pac = GenerateurBase.extend({
	type: TypeGenerateur.extract([
		TypeGenerateur.enum.pac_air_air,
		TypeGenerateur.enum.pac_air_eau,
		TypeGenerateur.enum.pac_eau_eau,
		TypeGenerateur.enum.pac_eau_glycolee_eau,
		TypeGenerateur.enum.pac_geothermique,
		TypeGenerateur.enum.autre_systeme_thermodynamique,
	]),
	energie: EnergieRefroidissement.extract([
		EnergieRefroidissement.enum.electricite,
	]),
	reseau_froid_id: non_applicable,
});

export const Climatiseur = GenerateurBase.extend({
	type: TypeGenerateur.extract([TypeGenerateur.enum.autre]),
	energie: EnergieRefroidissement.exclude([
		EnergieRefroidissement.enum.reseau_froid,
	]),
	reseau_froid_id: non_applicable,
});

export const ReseauFroid = GenerateurBase.extend({
	type: TypeGenerateur.extract([TypeGenerateur.enum.reseau_froid]),
	energie: EnergieRefroidissement.extract([
		EnergieRefroidissement.enum.reseau_froid,
	]),
});

export const Generateur = z.union([Pac, Climatiseur, ReseauFroid]);

export const GenerateurPerformance = z.intersection(
	Generateur,
	z.object({
		data: z.object({
			eer: z.number(),
			rdim: z.number(),
			consommations: z.array(Consommation),
		}),
	}),
);

export type Generateur = z.infer<typeof Generateur>;
export type GenerateurPerformance = z.infer<typeof GenerateurPerformance>;
export type GenerateurBase = z.infer<typeof GenerateurBase>;
export type Pac = z.infer<typeof Pac>;
export type Climatiseur = z.infer<typeof Climatiseur>;
export type ReseauFroid = z.infer<typeof ReseauFroid>;
