import { type ProductionDto } from "@open-dpe-logement/schemas/production";
import type { Context } from "../context.js";
import { mapPanneauPhotovoltaique } from "./production.panneau-photovoltaique.js";

export const mapProduction = (ctx: Context): ProductionDto => ({
	panneaux_photovoltaiques: ctx
		.panneaux_pv_collection()
		.map(mapPanneauPhotovoltaique),
});
