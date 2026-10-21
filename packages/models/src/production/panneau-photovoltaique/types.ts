import * as z from "zod";
import { id, inclinaison } from "../../common/types.js";
import { Orientation } from "../../common/enums.js";

export const PanneauPhotovoltaique = z.object({
	id,
	description: z.string(),
	orientation: Orientation,
	inclinaison,
	modules: z.number().int().gte(1).lte(1000),
	surface: z.number().positive().nullable(),
	installation_collective: z.boolean(),
});

export const PanneauPhotovoltaiquePerformance = PanneauPhotovoltaique.extend({
	data: z.object({
		kpv: z.number(),
		ppv: z.number(),
		spv: z.number(),
	}),
});

export type PanneauPhotovoltaique = z.infer<typeof PanneauPhotovoltaique>;
export type PanneauPhotovoltaiquePerformance = z.infer<
	typeof PanneauPhotovoltaiquePerformance
>;
