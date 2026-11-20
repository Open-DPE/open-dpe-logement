import * as z from "zod";
import { reference, description } from "../common/common.js";
import { Mitoyennete } from "./enveloppe.paroi.common.js";

const PositionSchema = z.object({
	mitoyennete: z.enum(Mitoyennete).meta({ title: "Mitoyenneté" }),
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
});

export type PositionSchema = z.infer<typeof PositionSchema>;
export type Position = PositionSchema;

export const ParoiSchema = z
	.object({
		reference,
		description,
		isolation: z.boolean().nullable().meta({ title: "Isolation" }),
		position: PositionSchema.meta({ title: "Position" }),
	})
	.meta({ title: "Paroi" });

export type ParoiSchema = z.infer<typeof ParoiSchema>;

export type Paroi = ParoiSchema;
