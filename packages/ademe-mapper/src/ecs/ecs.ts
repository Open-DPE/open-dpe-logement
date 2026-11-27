import { type EcsDto } from "@open-dpe-logement/schemas/ecs";
import type { Context } from "../context.js";
import { mapInstallation } from "./ecs.installation.js";

export const mapEcs = (ctx: Context): EcsDto => ({
	installations: ctx
		.installation_ecs_collection()
		.map((value) => mapInstallation({ value, ctx })),
});
