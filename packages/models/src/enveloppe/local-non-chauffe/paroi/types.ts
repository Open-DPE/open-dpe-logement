import * as z from "zod";
import { id } from "../../../common/types.js";
import { Mitoyennete } from "../../common/enums.js";

export const Position = z.object({
	mitoyennete: Mitoyennete,
	surface: z.number().positive(),
});

export const Paroi = z.object({
	id,
	description: z.string(),
	isolation: z.boolean().nullable(),
	position: Position,
});

export const ParoiPerformance = Paroi.extend({
	data: z.object({
		aue: z.number(),
		aiu: z.number(),
		isolation: z.boolean(),
	}),
});

export type Paroi = z.infer<typeof Paroi>;
export type ParoiPerformance = z.infer<typeof ParoiPerformance>;
export type Position = z.infer<typeof Position>;
