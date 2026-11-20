import * as z from "zod";
import type { Context } from "../context.js";
import { checkNestedReferences, checkReferences, parseAll } from "../issues.js";
import { type Override } from "../utils.js";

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
 * Règles :
 * - Unicité des références des installations et des systèmes
 *
 * @throws {ParseError}
 */
export const parseEcs = (val: EcsSchema, ctx: Context): Ecs => {
	const { issues, path } = ctx;

	// Contrôlée avant les liaisons : `bind` retient la première entité trouvée.
	checkReferences({
		entities: val.installations,
		issues,
		path: [...path, "installations"],
	});
	checkNestedReferences({
		collections: val.installations.map((installation, index) => ({
			entities: installation.systemes,
			path: [...path, "installations", index, "systemes"],
		})),
		issues,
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
