import * as z from "zod";
import { reference, description } from "../common/common.js";
import { Mitoyennete } from "./enveloppe.paroi.common.js";

const PositionDto = z.object({
	mitoyennete: z.enum(Mitoyennete).meta({ title: "Mitoyenneté" }),
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
});

export type PositionDto = z.infer<typeof PositionDto>;
export type Position = PositionDto;

export const ParoiDto = z
	.object({
		reference,
		description,
		isolation: z.boolean().nullable().meta({ title: "Isolation" }),
		position: PositionDto.meta({ title: "Position" }),
	})
	.meta({ title: "Paroi" });

export type ParoiDto = z.infer<typeof ParoiDto>;
export type Paroi = ParoiDto;
