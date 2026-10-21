import * as z from "zod";
import { TypeBatiment } from "./enums.js";
import { Appartement } from "./appartement/types.js";

/**
 * TODO: implémenter validation de l'adresse depuis la Base Adresse Nationale
 */
export const Adresse = z.object({
	ban_id: z.string().nullable(),
	nom: z.string(),
	code_postal: z.string().regex(/^\d{5}$/),
	code_insee: z.string().regex(/^\d[A-Z0-9]\d{3}$/),
	commune: z.string(),
});

export const BatimentBase = z.object({
	type: TypeBatiment,
	annee_construction: z.number().int(),
	annee_renovation: z.number().int().nullable(),
	altitude: z.number().int().gte(-1000).lte(10000),
	logements: z.number().int().gte(1),
	surface_habitable: z.number().positive(),
	hauteur_sous_plafond: z.number().positive(),
	materiaux_anciens: z.boolean(),
	rnb_id: z.string().nullable(),
	adresse: Adresse,
	appartements_visites: z.array(Appartement),
});

export const Maison = BatimentBase.extend({
	type: TypeBatiment.extract([TypeBatiment.enum.maison]),
	logements: z.union([z.literal(1), z.literal(2)]),
	appartements_visites: z.array(z.never()),
});

export const Immeuble = BatimentBase.extend({
	type: TypeBatiment.extract([TypeBatiment.enum.immeuble]),
	logements: z.number().int().gte(3),
});

export const Batiment = z.union([Maison, Immeuble]);

export const BatimentPerformance = z.intersection(
	Batiment,
	z.object({
		data: z.object({
			ratio_proratisation: z.number(),
			sh: z.number(),
			sh_moyenne: z.number(),
			hsp: z.number(),
		}),
	}),
);

export type Batiment = z.infer<typeof Batiment>;
export type BatimentPerformance = z.infer<typeof BatimentPerformance>;
export type BatimentBase = z.infer<typeof BatimentBase>;
export type Maison = z.infer<typeof Maison>;
export type Immeuble = z.infer<typeof Immeuble>;
export type Adresse = z.infer<typeof Adresse>;
