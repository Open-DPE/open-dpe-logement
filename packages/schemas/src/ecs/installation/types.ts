import * as z from "zod";
import { id, Consommation } from "../../common/types.js";
import { UsageSolaire } from "./enums.js";
import { Systeme, SystemePerformance } from "../systeme/types.js";

export const SolaireThermique = z.object({
	usage: UsageSolaire,
	annee_installation: z.number().int().nullable(),
	fecs: z.number().max(1).nullable(),
});

export const Installation = z.object({
	id,
	description: z.string(),
	surface: z.number().positive(),
	solaire_thermique: SolaireThermique.nullable(),
	systemes: z.array(Systeme).min(1).max(2),
});

export const InstallationPerformance = Installation.extend({
	systemes: z.array(SystemePerformance).min(1).max(2),
	data: z.object({
		consommations: z.array(Consommation),
		becs: z.number(),
		rdim: z.number(),
		fecs: z.number(),
		qdw: z.number(),
		qdw_ind_vc: z.number(),
		qdw_col_vc: z.number(),
		qdw_col_hvc: z.number(),
	}),
});

export type Installation = z.infer<typeof Installation>;
export type InstallationPerformance = z.infer<typeof InstallationPerformance>;
export type SolaireThermique = z.infer<typeof SolaireThermique>;
