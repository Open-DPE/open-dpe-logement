import * as z from "zod";
import { type Context, checkUniqueReferences } from "../parser.js";
import { type Override, parseSchema } from "../utils.js";

import {
	type Installation,
	InstallationDto,
	parseInstallation,
} from "./refroidissement.installation.js";

export const RefroidissementDto = z
	.object({
		installations: z
			.array(InstallationDto)
			.superRefine(checkUniqueReferences)
			.meta({
				title: "Installations",
				description: "Références des installations uniques",
			}),
	})
	.meta({ title: "Refroidissement" });

export type RefroidissementDto = z.infer<typeof RefroidissementDto>;

export type Refroidissement = Override<
	RefroidissementDto,
	{ installations: Installation[] }
>;

export const parseRefroidissement = (
	val: RefroidissementDto,
	ctx: Context,
): Refroidissement => {
	return {
		installations: val.installations.map((installation, index) =>
			parseInstallation(installation, {
				...ctx,
				path: [...ctx.path, "installations", index],
			}),
		),
	};
};

/**
 * Valide le refroidissement, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseRefroidissementDto = (val: unknown): RefroidissementDto =>
	parseSchema(val, RefroidissementDto);
