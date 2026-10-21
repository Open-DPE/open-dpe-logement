import * as z from "zod";
import { Usage } from "./enums.js";

import {
	PanneauPhotovoltaique,
	PanneauPhotovoltaiquePerformance,
} from "./panneau-photovoltaique/types.js";

export const Production = z.object({
	panneaux_photovoltaiques: z.array(PanneauPhotovoltaique),
});

export const ProductionPerformance = Production.extend({
	panneaux_photovoltaiques: z.array(PanneauPhotovoltaiquePerformance),
	data: z.object({
		ppv: z.number(),
		tap: z.number(),
		tcv: z.number(),
		tapl: z.number(),
		celec: z.record(Usage, z.number()),
		celec_ac: z.record(Usage, z.number()),
		tac: z.record(Usage, z.number()),
	}),
});

export type Production = z.infer<typeof Production>;
export type ProductionPerformance = z.infer<typeof ProductionPerformance>;
export type ParUsage<T> = { [usage in Usage]: T };
