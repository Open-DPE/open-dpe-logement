import * as z from "zod";
import { id, Consommation } from "../../common/types.js";
import { UsageSolaire } from "./enums.js";
import { Systeme, SystemePerformance } from "../systeme/types.js";

export const SolaireThermique = z.object({
	usage: UsageSolaire,
	annee_installation: z.number().int().nullable(),
	fch: z.number().min(0).max(1).nullable(),
});

export const Installation = z.object({
	id,
	description: z.string(),
	surface: z.number().positive(),
	comptage_individuel: z.boolean(),
	solaire_thermique: SolaireThermique.nullable(),
	systemes: z.array(Systeme).min(1),
});

export const InstallationPerformance = Installation.extend({
	systemes: z.array(SystemePerformance).min(1),
	data: z.object({
		consommations: z.array(Consommation),
		bch: z.number(),
		rdim: z.number(),
		pch: z.number(),
		fch: z.number(),
		effet_joule: z.boolean(),
	}),
});

export type Installation = z.infer<typeof Installation>;
export type InstallationPerformance = z.infer<typeof InstallationPerformance>;
export type SolaireThermique = z.infer<typeof SolaireThermique>;
