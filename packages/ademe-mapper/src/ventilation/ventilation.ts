import { ventilation } from "@open-dpe-logement/schemas";
import type { Context } from "../context.js";
import { mapInstallation } from "./ventilation.installation.js";

export const mapVentilation = (
	ctx: Context,
): ventilation.VentilationSchema => ({
	installations: ctx
		.ventilation_collection()
		.map((value) => mapInstallation({ value, ctx })),
});
