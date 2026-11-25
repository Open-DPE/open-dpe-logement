import * as z from "zod";
import { type Context, checkUniqueReferences } from "../parser.js";
import { type Override } from "../utils.js";

import {
	type Installation,
	InstallationDto,
	parseInstallation,
} from "./refroidissement.installation.js";

export const RefroidissementDto = z
	.object({
		installations: z.array(InstallationDto).meta({ title: "Installations" }),
	})
	.meta({ title: "Refroidissement" });

export type RefroidissementDto = z.infer<typeof RefroidissementDto>;

export type Refroidissement = Override<
	RefroidissementDto,
	{ installations: Installation[] }
>;

/**
 * @assert références des installations uniques
 */
export const parseRefroidissement = (
	val: RefroidissementDto,
	ctx: Context,
): Refroidissement => {
	checkUniqueReferences(val.installations, {
		path: [...ctx.path, "installations"],
		addIssue: ctx.addIssue,
	});
	return {
		installations: val.installations.map((installation, index) =>
			parseInstallation(installation, {
				...ctx,
				path: [...ctx.path, "installations", index],
			}),
		),
	};
};
