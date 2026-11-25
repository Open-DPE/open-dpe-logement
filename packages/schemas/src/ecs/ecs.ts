import * as z from "zod";
import { type Context, checkUniqueReferences } from "../parser.js";
import { type Override } from "../utils.js";

import {
	type Installation,
	InstallationDto,
	parseInstallation,
} from "./ecs.installation.js";

export const EcsDto = z
	.object({
		installations: z
			.array(InstallationDto)
			.min(1)
			.meta({ title: "Installations" }),
	})
	.meta({ title: "ECS" });

export type EcsDto = z.infer<typeof EcsDto>;

export type Ecs = Override<EcsDto, { installations: Installation[] }>;

/**
 * @assert références des installations uniques
 */
export const parseEcs = (val: EcsDto, ctx: Context): Ecs => {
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
