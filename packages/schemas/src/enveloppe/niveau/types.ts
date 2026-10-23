import * as z from "zod";
import { id } from "../../common/types.js";
import { Inertie, InertieParoi } from "../common/enums.js";

export const Niveau = z.object({
	id,
	description: z.string(),
	surface: z.number().positive(),
	inertie_paroi_verticale: InertieParoi.nullable(),
	inertie_plancher_bas: InertieParoi.nullable(),
	inertie_plancher_haut: InertieParoi.nullable(),
});

export const NiveauPerformance = Niveau.extend({
	data: z.object({
		inertie: Inertie,
	}),
});

export type Niveau = z.infer<typeof Niveau>;
export type NiveauPerformance = z.infer<typeof NiveauPerformance>;
