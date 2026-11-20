import * as z from "zod";
import type { EnumValues, Override } from "../utils.js";
import { reference, description, annee } from "../common/common.js";

import {
	Inertie,
	IsolationSchema,
	PositionLocalNonChauffeSchema,
	PositionAutresSchema,
	TypeParoi,
	type PositionLiee,
	type ParoiContext,
	parsePosition,
	checkAnneesParoi,
} from "./enveloppe.paroi.common.js";

export const Materiau = {
	pierre_moellons: "pierre_moellons",
	pierre_moellons_avec_remplissage: "pierre_moellons_avec_remplissage",
	pise_ou_beton_terre: "pise_ou_beton_terre",
	pan_bois_sans_remplissage: "pan_bois_sans_remplissage",
	pan_bois_avec_remplissage: "pan_bois_avec_remplissage",
	bois_rondin: "bois_rondin",
	brique_pleine_simple: "brique_pleine_simple",
	brique_pleine_double_avec_lame_air: "brique_pleine_double_avec_lame_air",
	brique_creuse: "brique_creuse",
	bloc_beton_plein: "bloc_beton_plein",
	bloc_beton_creux: "bloc_beton_creux",
	beton_banche: "beton_banche",
	beton_machefer: "beton_machefer",
	brique_terre_cuite_alveolaire: "brique_terre_cuite_alveolaire",
	sandwich_beton_isolant_beton_sans_isolation_rapportee:
		"sandwich_beton_isolant_beton_sans_isolation_rapportee",
	cloison_platre: "cloison_platre",
	ossature_bois_sans_remplissage: "ossature_bois_sans_remplissage",
	ossature_bois_avec_remplissage_tout_venant:
		"ossature_bois_avec_remplissage_tout_venant",
	ossature_bois_avec_remplissage_isolant:
		"ossature_bois_avec_remplissage_isolant",
	beton_cellulaire: "beton_cellulaire",
	autres: "autres",
} as const;

export type Materiau = EnumValues<typeof Materiau>;

export const Doublage = {
	sans_doublage: "sans_doublage",
	indetermine: "indetermine",
	lame_air_inferieur_15mm: "lame_air_inferieur_15mm",
	lame_air_superieur_15mm: "lame_air_superieur_15mm",
	materiaux_connu: "materiaux_connu",
} as const;

export type Doublage = EnumValues<typeof Doublage>;

const ComposantSchema = z.object({
	materiau: z.enum(Materiau).meta({ title: "Matériau" }),
	epaisseur: z.number().positive().meta({ title: "Épaisseur", unit: "cm" }),
	materiau_ancien: z.boolean().meta({ title: "Matériau ancien" }),
	u0: z.number().positive().nullable().meta({
		title: "Coefficient de transmission thermique nu connu et justifié",
		unit: "W/m².K",
	}),
});

export type ComposantSchema = z.infer<typeof ComposantSchema>;
export type Composant = ComposantSchema;

const _PositionSchema = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
});

export const PositionSchema = z.discriminatedUnion("mitoyennete", [
	PositionLocalNonChauffeSchema.extend(_PositionSchema.shape),
	PositionAutresSchema.extend(_PositionSchema.shape),
]);

export type PositionSchema = z.infer<typeof PositionSchema>;
export type Position = PositionLiee<PositionSchema>;

export const MurSchema = z
	.object({
		reference,
		description,
		composants: z.array(ComposantSchema),
		doublage: z.enum(Doublage).nullable().meta({ title: "Doublage" }),
		enduit_isolant: z
			.boolean()
			.nullable()
			.meta({ title: "Présence d'un enduit isolant" }),
		inertie: z.enum(Inertie).nullable().meta({ title: "Inertie" }),
		annee_construction: annee
			.nullable()
			.meta({ title: "Année de construction" }),
		annee_renovation: annee.nullable().meta({ title: "Année de rénovation" }),
		u0: z.number().positive().nullable().meta({
			title: "Coefficient de transmission thermique nu connu et justifié",
			unit: "W/m².K",
		}),
		u: z.number().positive().nullable().meta({
			title: "Coefficient de transmission thermique connu et justifié",
			unit: "W/m².K",
		}),
		position: PositionSchema.meta({ title: "Position" }),
		isolation: IsolationSchema.meta({ title: "Isolation" }),
	})
	.meta({ title: "Mur" });

export type MurSchema = z.infer<typeof MurSchema>;

export type Mur = Override<MurSchema, { position: Position }> & {
	_kind: typeof TypeParoi.mur;
};

/**
 * Règles :
 * - L'année de construction doit être supérieure ou égale à l'année de construction du bâtiment
 * - L'année de construction doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - L'année de rénovation doit être supérieure ou égale à l'année de construction du mur
 * - L'année de rénovation doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - L'année d'installation de l'isolation doit être supérieure ou égale à l'année de construction du bâtiment et du mur
 * - L'année d'installation de l'isolation doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - Le local non chauffé référencé doit correspondre à un local non chauffé déclaré
 */
export const parseMur = (val: MurSchema, ctx: ParoiContext): Mur => {
	checkAnneesParoi(val, ctx);

	return {
		...val,
		_kind: TypeParoi.mur,
		position: parsePosition(val.position, {
			...ctx,
			path: [...ctx.path, "position"],
		}),
	};
};
