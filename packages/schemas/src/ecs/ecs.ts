import * as z from "zod";
import { type Override } from "../utils.js";
import { parseAll } from "../issues.js";
import type { Context } from "../context.js";

import {
	type Installation,
	InstallationSchema,
	parseInstallation,
} from "./ecs.installation.js";

export const EcsSchema = z
	.object({
		installations: z
			.array(InstallationSchema)
			.min(1)
			.meta({ title: "Installations" }),
	})
	.meta({ title: "ECS" });

export type EcsSchema = z.infer<typeof EcsSchema>;

export type Ecs = Override<EcsSchema, { installations: Installation[] }>;

/**
 * @throws {ParseError}
 */
export const parseEcs = (val: EcsSchema, ctx: Context): Ecs => ({
	installations: parseAll(val.installations, (installation, index) =>
		parseInstallation(installation, {
			...ctx,
			path: [...ctx.path, "installations", index],
		}),
	),
});
