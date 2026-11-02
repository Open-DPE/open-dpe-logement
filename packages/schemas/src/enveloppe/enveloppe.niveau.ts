import * as z from "zod";
import { description } from "../utils.js";
import { Inertie } from "./enveloppe.paroi.js";

export const NiveauSchema = z
	.object({
		description,
		surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
		inertie_paroi_verticale: Inertie.nullable(),
		inertie_plancher_bas: Inertie.nullable(),
		inertie_plancher_haut: Inertie.nullable(),
	})
	.meta({ title: "Niveau" });

export type Niveau = z.infer<typeof NiveauSchema>;
