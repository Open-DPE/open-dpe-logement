import * as z from "zod";
import { id, Consommation } from "../../common/types.js";
import { Systeme, SystemePerformance } from "../systeme/types.js";

export const Installation = z.object({
	id,
	description: z.string(),
	surface: z.number().positive(),
	systemes: z.array(Systeme).min(1),
});

export const InstallationPerformance = Installation.extend({
	systemes: z.array(SystemePerformance).min(1),
	data: z.object({
		consommations: z.array(Consommation),
		bfr: z.number(),
		caux: z.number(),
		rdim: z.number(),
	}),
});

export type Installation = z.infer<typeof Installation>;
export type InstallationPerformance = z.infer<typeof InstallationPerformance>;
