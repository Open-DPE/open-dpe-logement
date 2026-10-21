import * as z from "zod";
import { Energie, Mois, Usage } from "./enums.js";

export const id = z.uuid();
export const inclinaison = z.number().int().gte(0).max(90);
export const non_applicable = z.null();

export const Consommation = z.object({
	energie: Energie,
	usage: Usage,
	cef: z.number(),
	cef_enr: z.number(),
	cep: z.number(),
	eges: z.number(),
});

export type Consommation = z.infer<typeof Consommation>;
export type ParMois<T> = { [K in Mois]: T };
export type ParUsage<T> = { [K in Usage]?: T };
export type ParEnergie<T> = { [K in Energie]?: T };
export type ParUsageEtParEnergie<T> = { [K in Usage]?: ParEnergie<T> };
