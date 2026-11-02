import * as z from "zod";
import { addIssue, ISSUE_CODES } from "../issues.js";
import type { Context } from "../context.js";
import { annee } from "../utils.js";
import { Appartement } from "./batiment.appartement.js";

export const TypeBatiment = z
	.enum({
		maison: "maison",
		immeuble: "immeuble",
	})
	.meta({ title: "Type de bâtiment" });

export type TypeBatiment = z.infer<typeof TypeBatiment>;

/**
 * TODO: implémenter validation de l'adresse depuis la Base Adresse Nationale
 */
const AdresseSchema = z
	.object({
		ban_id: z.string().nullable(),
		nom: z.string(),
		code_postal: z.string().regex(/^\d{5}$/),
		code_insee: z.string().regex(/^\d[A-Z0-9]\d{3}$/),
		commune: z.string(),
	})
	.meta({ title: "Adresse" });

const _BatimentSchema = z.object({
	type: TypeBatiment,
	annee_construction: annee.meta({ title: "Année de construction" }),
	annee_renovation: annee.nullable().meta({ title: "Année de rénovation" }),
	altitude: z
		.number()
		.int()
		.gte(-1000)
		.lte(10000)
		.meta({ title: "Altitude", unit: "m" }),
	logements: z.number().int().gte(1).meta({ title: "Nombre de logements" }),
	surface_habitable: z
		.number()
		.positive()
		.meta({ title: "Surface habitable", unit: "m²" }),
	hauteur_sous_plafond: z
		.number()
		.positive()
		.meta({ title: "Hauteur sous plafond", unit: "m" }),
	materiaux_anciens: z.boolean().meta({ title: "Matériaux anciens" }),
	rnb_id: z.string().nullable().meta({
		title: "Identifiant RNB",
		description:
			"Identifiant du bâtiment dans le Référentiel National des Bâtiments",
	}),
	adresse: AdresseSchema,
	appartements_visites: z
		.array(Appartement)
		.meta({ title: "Appartements visités" }),
});

const MaisonSchema = _BatimentSchema.extend({
	type: TypeBatiment.extract([TypeBatiment.enum.maison]),
	logements: z.literal([1, 2]),
	appartements_visites: z.array(z.never()),
});

const ImmeubleSchema = _BatimentSchema.extend({
	type: TypeBatiment.extract([TypeBatiment.enum.immeuble]),
	logements: z.number().int().gte(3),
});

export const BatimentSchema = z
	.discriminatedUnion("type", [MaisonSchema, ImmeubleSchema])
	.meta({ title: "Bâtiment" });

type BatimentSchema = z.infer<typeof BatimentSchema>;

export type Batiment = BatimentSchema;
export type Maison = z.infer<typeof MaisonSchema>;
export type Immeuble = z.infer<typeof ImmeubleSchema>;

export const isMaison = (value: Batiment): value is Maison => {
	return value.type === TypeBatiment.enum.maison;
};

export const isImmeuble = (value: Batiment): value is Immeuble => {
	return value.type === TypeBatiment.enum.immeuble;
};

/**
 * Règles:
 * - L'année de construction doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - L'année de rénovation doit être supérieure ou égale à l'année de construction
 * - L'année de rénovation doit être inférieure ou égale à l'année d'établissement du diagnostic
 */
export const parseBatiment = (val: BatimentSchema, ctx: Context): Batiment => {
	const { annee_etablissement, issues, path } = ctx;

	if (val.annee_construction > annee_etablissement) {
		addIssue({
			issues,
			code: ISSUE_CODES.UNPROCESSABLE,
			path: [...path, "annee_construction"],
			message:
				"L'année de construction doit être inférieure ou égale à l'année d'établissement du diagnostic",
		});
	}
	if (val.annee_renovation && val.annee_renovation < val.annee_construction) {
		addIssue({
			issues,
			code: ISSUE_CODES.UNPROCESSABLE,
			path: [...path, "annee_renovation"],
			message:
				"L'année de rénovation doit être supérieure ou égale à l'année de construction",
		});
	}
	if (val.annee_renovation && val.annee_renovation > annee_etablissement) {
		addIssue({
			issues,
			code: ISSUE_CODES.UNPROCESSABLE,
			path: [...path, "annee_renovation"],
			message:
				"L'année de rénovation doit être inférieure ou égale à l'année d'établissement du diagnostic",
		});
	}
	return val;
};
