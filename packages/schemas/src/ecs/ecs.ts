import * as z from "zod";
import { type Context, checkUniqueReferences } from "../parser.js";
import { type Override, parseSchema } from "../utils.js";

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
			.superRefine(checkUniqueReferences)
			.meta({
				title: "Installations",
				description: "Références des installations uniques",
			}),
	})
	.meta({ title: "ECS" });

export type EcsDto = z.infer<typeof EcsDto>;

export type Ecs = Override<EcsDto, { installations: Installation[] }>;

export const parseEcs = (val: EcsDto, ctx: Context): Ecs => {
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
 * Valide l'eau chaude sanitaire, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseEcsDto = (val: unknown): EcsDto => parseSchema(val, EcsDto);
