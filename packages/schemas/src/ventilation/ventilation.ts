import * as z from "zod";
import { parseAll } from "../issues.js";
import type { Context } from "../context.js";

import {
	type Installation,
	InstallationSchema,
	parseInstallation,
} from "./ventilation.installation.js";

export const VentilationSchema = z
	.object({
		installations: z.array(InstallationSchema).min(1).meta({
			title: "Installations",
		}),
	})
	.meta({ title: "Ventilation" });

type VentilationSchema = z.infer<typeof VentilationSchema>;

export type Ventilation = { installations: Installation[] };

export const parseVentilation = (
	val: VentilationSchema,
	ctx: Context,
): Ventilation => ({
	installations: parseAll(val.installations, (installation, index) =>
		parseInstallation(installation, {
			...ctx,
			path: [...ctx.path, "installations", index],
		}),
	),
});
