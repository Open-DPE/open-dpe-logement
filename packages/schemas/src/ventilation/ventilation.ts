import * as z from "zod";
import { type Context, checkUniqueReferences } from "../parser.js";

import {
	type Installation,
	InstallationDto,
	parseInstallation,
} from "./ventilation.installation.js";

export const VentilationDto = z
	.object({
		installations: z.array(InstallationDto).min(1).meta({
			title: "Installations",
		}),
	})
	.meta({ title: "Ventilation" });

export type VentilationDto = z.infer<typeof VentilationDto>;
export type Ventilation = { installations: Installation[] };

/**
 * @assert références des installations uniques
 */
export const parseVentilation = (
	val: VentilationDto,
	ctx: Context,
): Ventilation => {
	checkUniqueReferences(val.installations, {
		...ctx,
		path: [...ctx.path, "installations"],
	});

	return {
		installations: val.installations.map((item, index) =>
			parseInstallation(item, {
				...ctx,
				path: [...ctx.path, "installations", index],
			}),
		),
	};
};
