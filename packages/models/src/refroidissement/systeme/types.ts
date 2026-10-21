import * as z from "zod";
import { id, Consommation } from "../../common/types.js";

export const Systeme = z.object({
	generateur_id: id,
});

export const SystemePerformance = Systeme.extend({
	data: z.object({
		consommations: z.array(Consommation),
		cfr: z.number(),
		caux: z.number(),
		caux_dist: z.number(),
		rdim: z.number(),
	}),
});

export type Systeme = z.infer<typeof Systeme>;
export type SystemePerformance = z.infer<typeof SystemePerformance>;
