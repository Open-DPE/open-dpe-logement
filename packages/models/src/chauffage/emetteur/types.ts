import * as z from "zod";
import { id } from "../../common/types.js";
import { TemperatureDistribution } from "../enums.js";
import { Type } from "./enums.js";

export const Emetteur = z.object({
	id,
	description: z.string(),
	type: Type,
	temperature_distribution: TemperatureDistribution.nullable(),
	robinet_thermostatique: z.boolean(),
	annee_installation: z.number().int().nullable(),
});

export const EmetteurPerformance = Emetteur.extend({
	data: z.object({
		delta_pem: z.number(),
		fcot: z.number(),
		dtheta_dim: z.number(),
	}),
});

export type Emetteur = z.infer<typeof Emetteur>;
export type EmetteurPerformance = z.infer<typeof EmetteurPerformance>;
