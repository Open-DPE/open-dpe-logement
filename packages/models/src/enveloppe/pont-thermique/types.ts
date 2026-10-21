import * as z from "zod";
import { id, non_applicable } from "../../common/types.js";
import { TypeLiaison } from "./enums.js";

export const LiaisonBase = z.object({
	type: TypeLiaison,
	mur_id: id,
	plancher_id: id.nullable(),
	ouverture_id: id.nullable(),
	pont_thermique_partiel: z.boolean(),
});

export const LiaisonPlancherBasMur = LiaisonBase.extend({
	type: TypeLiaison.extract([TypeLiaison.enum.plancher_bas_mur]),
	pont_thermique_partiel: z.literal(false),
	plancher_id: id,
	ouverture_id: non_applicable,
});

export const LiaisonPlancherHautMur = LiaisonBase.extend({
	type: TypeLiaison.extract([TypeLiaison.enum.plancher_haut_mur]),
	pont_thermique_partiel: z.literal(false),
	plancher_id: id,
	ouverture_id: non_applicable,
});

export const LiaisonBaieMur = LiaisonBase.extend({
	type: TypeLiaison.extract([TypeLiaison.enum.baie_mur]),
	pont_thermique_partiel: z.literal(false),
	ouverture_id: id,
	plancher_id: non_applicable,
});

export const LiaisonPorteMur = LiaisonBase.extend({
	type: TypeLiaison.extract([TypeLiaison.enum.porte_mur]),
	pont_thermique_partiel: z.literal(false),
	ouverture_id: id,
	plancher_id: non_applicable,
});

export const LiaisonRefendMur = LiaisonBase.extend({
	type: TypeLiaison.extract([TypeLiaison.enum.refend_mur]),
	ouverture_id: non_applicable,
	plancher_id: non_applicable,
});

export const LiaisonPlancherIntermediaireMur = LiaisonBase.extend({
	type: TypeLiaison.extract([TypeLiaison.enum.plancher_intermediaire_mur]),
	ouverture_id: non_applicable,
	plancher_id: non_applicable,
});

export const Liaison = z.union([
	LiaisonPlancherBasMur,
	LiaisonPlancherHautMur,
	LiaisonBaieMur,
	LiaisonPorteMur,
	LiaisonRefendMur,
	LiaisonPlancherIntermediaireMur,
]);

export const PontThermique = z.object({
	id,
	description: z.string(),
	longueur: z.number().positive(),
	kpt: z.number().positive().nullable(),
	liaison: Liaison,
});

export const PontThermiquePerformance = z.intersection(
	PontThermique,
	z.object({
		data: z.object({
			pt: z.number(),
			c: z.number(),
			kpt: z.number(),
		}),
	}),
);

export type PontThermique = z.infer<typeof PontThermique>;
export type PontThermiquePerformance = z.infer<typeof PontThermiquePerformance>;
export type Liaison = z.infer<typeof Liaison>;
export type LiaisonBase = z.infer<typeof LiaisonBase>;
export type LiaisonPlancherBasMur = z.infer<typeof LiaisonPlancherBasMur>;
export type LiaisonPlancherHautMur = z.infer<typeof LiaisonPlancherHautMur>;
export type LiaisonBaieMur = z.infer<typeof LiaisonBaieMur>;
export type LiaisonPorteMur = z.infer<typeof LiaisonPorteMur>;
export type LiaisonRefendMur = z.infer<typeof LiaisonRefendMur>;
export type LiaisonPlancherIntermediaireMur = z.infer<
	typeof LiaisonPlancherIntermediaireMur
>;
