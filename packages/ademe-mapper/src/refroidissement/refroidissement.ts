import { refroidissement } from "@open-dpe-logement/schemas";
import type { Context } from "../context.js";
import { mapInstallation } from "./refroidissement.installation.js";

export const mapRefroidissement = (
	ctx: Context,
): refroidissement.RefroidissementSchema => ({
	installations: ctx
		.climatisation_collection()
		.map((value) => mapInstallation({ value, ctx })),
});
