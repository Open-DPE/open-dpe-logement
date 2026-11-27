import * as z from "zod";
import { type Context, checkUniqueReferences } from "../parser.js";
import { parseSchema } from "../utils.js";

import {
	type Installation,
	InstallationDto,
	parseInstallation,
} from "./ventilation.installation.js";

export const VentilationDto = z
	.object({
		installations: z
			.array(InstallationDto)
			.min(1)
			.superRefine(checkUniqueReferences)
			.meta({
				title: "Installations",
				description: "Références des installations uniques",
			}),
	})
	.meta({ title: "Ventilation" });

export type VentilationDto = z.infer<typeof VentilationDto>;
export type Ventilation = { installations: Installation[] };

/**
 * Valide la ventilation, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseVentilationDto = (val: unknown): VentilationDto =>
	parseSchema(val, VentilationDto);

export const parseVentilation = (
	val: VentilationDto,
	ctx: Context,
): Ventilation => ({
	installations: val.installations.map((item, index) =>
		parseInstallation(item, {
			...ctx,
			path: [...ctx.path, "installations", index],
		}),
	),
});
