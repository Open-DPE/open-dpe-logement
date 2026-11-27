import * as z from "zod";
import { parseSchema } from "../utils.js";
import { reference, description } from "../common/common.js";
import { Inertie } from "./enveloppe.paroi.common.js";

export const NiveauDto = z
	.object({
		reference,
		description,
		surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
		inertie_paroi_verticale: z
			.enum(Inertie)
			.nullable()
			.meta({ title: "Inertie paroi verticale" }),
		inertie_plancher_bas: z
			.enum(Inertie)
			.nullable()
			.meta({ title: "Inertie plancher bas" }),
		inertie_plancher_haut: z
			.enum(Inertie)
			.nullable()
			.meta({ title: "Inertie plancher haut" }),
	})
	.meta({ title: "Niveau" });

export type NiveauDto = z.infer<typeof NiveauDto>;
export type Niveau = NiveauDto;

/**
 * Valide un niveau.
 * @throws {ValidationError}
 */
export const parseNiveauDto = (val: unknown): NiveauDto =>
	parseSchema(val, NiveauDto);
