import { type RefroidissementDto } from "@open-dpe-logement/schemas/refroidissement";
import type { Context } from "../context.js";
import { mapInstallation } from "./refroidissement.installation.js";

export const mapRefroidissement = (ctx: Context): RefroidissementDto => ({
	installations: ctx
		.climatisation_collection()
		.map((value) => mapInstallation({ value, ctx })),
});
