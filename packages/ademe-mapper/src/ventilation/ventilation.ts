import { type VentilationDto } from "@open-dpe-logement/schemas/ventilation";
import type { Context } from "../context.js";
import { mapInstallation } from "./ventilation.installation.js";

export const mapVentilation = (ctx: Context): VentilationDto => ({
	installations: ctx
		.ventilation_collection()
		.map((value) => mapInstallation({ value, ctx })),
});
