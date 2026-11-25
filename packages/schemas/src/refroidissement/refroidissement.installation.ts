import * as z from "zod";
import { reference, description } from "../common/common.js";
import { type Context, checkUniqueReferences } from "../parser.js";
import type { Override } from "../utils.js";

import {
	type Systeme,
	SystemeDto,
	parseSysteme,
} from "./refroidissement.systeme.js";

export const InstallationDto = z
	.object({
		reference,
		description,
		surface: z
			.number()
			.positive()
			.meta({ title: "Surface couverte", unit: "m²" }),

		systemes: z.array(SystemeDto).min(1).meta({ title: "Systèmes associés" }),
	})
	.meta({ title: "Installation" });

export type InstallationDto = z.infer<typeof InstallationDto>;
export type Installation = Override<InstallationDto, { systemes: Systeme[] }>;

/**
 * @assert références des systèmes uniques
 */
export const parseInstallation = (
	val: InstallationDto,
	ctx: Context,
): Installation => {
	checkUniqueReferences(val.systemes, {
		...ctx,
		path: [...ctx.path, "systemes"],
	});

	return {
		...val,
		systemes: val.systemes.map((systeme, index) =>
			parseSysteme(systeme, { ...ctx, path: [...ctx.path, "systemes", index] }),
		),
	};
};
