import * as z from "zod";
import { type Override } from "../utils.js";
import { parseAll } from "../issues.js";
import type { Context } from "../context.js";

import {
	type Installation,
	InstallationSchema,
	parseInstallation,
} from "./refroidissement.installation.js";

export const RefroidissementSchema = z
	.object({
		installations: z.array(InstallationSchema).meta({ title: "Installations" }),
	})
	.meta({ title: "Refroidissement" });

export type RefroidissementSchema = z.infer<typeof RefroidissementSchema>;

export type Refroidissement = Override<
	RefroidissementSchema,
	{ installations: Installation[] }
>;

export const parseRefroidissement = (
	val: RefroidissementSchema,
	ctx: Context,
): Refroidissement => ({
	installations: parseAll(val.installations, (installation, index) =>
		parseInstallation(installation, {
			...ctx,
			path: [...ctx.path, "installations", index],
		}),
	),
});
