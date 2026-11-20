import * as z from "zod";
import { reference, description } from "../common/common.js";
import { Inertie } from "./enveloppe.paroi.common.js";

export const NiveauSchema = z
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

export type NiveauSchema = z.infer<typeof NiveauSchema>;

export type Niveau = NiveauSchema;
