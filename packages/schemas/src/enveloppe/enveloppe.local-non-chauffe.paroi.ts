import * as z from "zod";
import { description } from "../utils.js";
import { Mitoyennete } from "./enveloppe.paroi.js";

const PositionSchema = z.object({
	mitoyennete: Mitoyennete,
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
});

export const ParoiSchema = z
	.object({
		description,
		isolation: z.boolean().nullable().meta({ title: "Isolation" }),
		position: PositionSchema.meta({ title: "Position" }),
	})
	.meta({ title: "Paroi" });

export type Paroi = z.infer<typeof ParoiSchema>;
