import { production } from "@open-dpe-logement/schemas";
import type { Context } from "../context.js";
import { mapPanneauPhotovoltaique } from "./production.panneau-photovoltaique.js";

export const mapProduction = (ctx: Context): production.ProductionSchema => ({
	panneaux_photovoltaiques: ctx
		.panneaux_pv_collection()
		.map(mapPanneauPhotovoltaique),
});
