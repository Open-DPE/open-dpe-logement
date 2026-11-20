import * as z from "zod";
import type { Context } from "../context.js";
import { parseAll } from "../issues.js";
import type { Override } from "../utils.js";
import { reference, description } from "../common/common.js";

import {
	type Systeme,
	SystemeSchema,
	parseSysteme,
} from "./refroidissement.systeme.js";

export const InstallationSchema = z
	.object({
		reference,
		description,
		surface: z
			.number()
			.positive()
			.meta({ title: "Surface couverte", unit: "m²" }),

		systemes: z
			.array(SystemeSchema)
			.min(1)
			.meta({ title: "Systèmes associés" }),
	})
	.meta({ title: "Installation" });

export type InstallationSchema = z.infer<typeof InstallationSchema>;
export type Installation = Override<
	InstallationSchema,
	{ systemes: Systeme[] }
>;

export const parseInstallation = (
	val: InstallationSchema,
	ctx: Context,
): Installation => ({
	...val,
	systemes: parseAll(val.systemes, (systeme, index) =>
		parseSysteme(systeme, { ...ctx, path: [...ctx.path, "systemes", index] }),
	),
});
