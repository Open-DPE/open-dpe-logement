import * as z from "zod";
import type { Context } from "../context.js";
import { checkReferences, parseAll } from "../issues.js";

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

export type VentilationSchema = z.infer<typeof VentilationSchema>;
export type Ventilation = { installations: Installation[] };

/**
 * Règles :
 * - Unicité des références des installations
 */
export const parseVentilation = (
	val: VentilationSchema,
	ctx: Context,
): Ventilation => {
	const { issues, path } = ctx;

	checkReferences({
		entities: val.installations,
		issues,
		path: [...path, "installations"],
	});

	return {
		installations: parseAll(val.installations, (installation, index) =>
			parseInstallation(installation, {
				...ctx,
				path: [...path, "installations", index],
			}),
		),
	};
};
