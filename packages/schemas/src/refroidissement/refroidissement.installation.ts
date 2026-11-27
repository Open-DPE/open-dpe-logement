import * as z from "zod";
import { reference, description } from "../common/common.js";
import { type Context, checkUniqueReferences } from "../parser.js";
import { type Override, parseSchema } from "../utils.js";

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

		systemes: z
			.array(SystemeDto)
			.min(1)
			.superRefine(checkUniqueReferences)
			.meta({
				title: "Systèmes associés",
				description: "Références des systèmes uniques",
			}),
	})
	.meta({ title: "Installation" });

export type InstallationDto = z.infer<typeof InstallationDto>;
export type Installation = Override<InstallationDto, { systemes: Systeme[] }>;

export const parseInstallation = (
	val: InstallationDto,
	ctx: Context,
): Installation => {
	return {
		...val,
		systemes: val.systemes.map((systeme, index) =>
			parseSysteme(systeme, { ...ctx, path: [...ctx.path, "systemes", index] }),
		),
	};
};

/**
 * Valide une installation de refroidissement, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseInstallationDto = (val: unknown): InstallationDto =>
	parseSchema(val, InstallationDto);
