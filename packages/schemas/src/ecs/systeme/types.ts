import * as z from "zod";
import { id, Consommation } from "../../common/types.js";
import { BouclageReseau } from "./enums.js";

export const Reseau = z.object({
	alimentation_contigue: z.boolean(),
	niveaux_desservis: z.number().int().min(1),
	isolation: z.boolean().nullable(),
	bouclage: BouclageReseau.nullable(),
});

export const Stockage = z.object({
	volume: z.number().positive(),
	volume_chauffe: z.boolean(),
});

export const Systeme = z.object({
	id,
	description: z.string(),
	generateur_id: id,
	reseau: Reseau,
	stockage: Stockage.nullable(),
});

export const SystemePerformance = Systeme.extend({
	data: z.object({
		consommations: z.array(Consommation),
		cecs: z.number(),
		caux: z.number(),
		caux_gen: z.number(),
		caux_dist: z.number(),
		rdim: z.number(),
		qgw: z.number(),
		qgw_rec: z.number(),
		qdw: z.number(),
		qdw_ind_vc: z.number(),
		qdw_col_vc: z.number(),
		qdw_col_hvc: z.number(),
		qcirb: z.number(),
		qtrac: z.number(),
		iecs: z.number(),
		rd: z.number(),
		rs: z.number().nullable(),
		rg: z.number().nullable(),
		rgs: z.number().nullable(),
	}),
});

export type Systeme = z.infer<typeof Systeme>;
export type SystemePerformance = z.infer<typeof SystemePerformance>;
export type Reseau = z.infer<typeof Reseau>;
export type Stockage = z.infer<typeof Stockage>;
