import { ecs } from "@open-dpe-logement/schemas";
import type { Context } from "../context.js";
import { mapInstallation } from "./ecs.installation.js";

export const mapEcs = (ctx: Context): ecs.EcsSchema => ({
	installations: ctx
		.installation_ecs_collection()
		.map((value) => mapInstallation({ value, ctx })),
});
