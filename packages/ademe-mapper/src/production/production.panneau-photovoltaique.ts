import { production } from "@open-dpe-logement/schemas";
import type { Context, PanneauxPv } from "../context.js";
import { createReference } from "../utils.js";

export const mapPanneauPhotovoltaique = (
	value: PanneauxPv,
): production.panneauPhotovoltaique.PanneauPhotovoltaiqueSchema => ({
	reference: createReference("panneau-photovoltaique", value.index),
	description: "Non renseigné",
	orientation: mapOrientation(value),
	inclinaison: mapInclinaison(value),
	modules: value.nombre_module || 1,
	surface: value.surface_totale_capteurs || null,
	installation_collective:
		null != value.ratio_virtualisation && value.ratio_virtualisation > 0,
});

const mapOrientation = (
	value: PanneauxPv,
): production.panneauPhotovoltaique.Orientation => {
	switch (value.enum_orientation_pv_id) {
		case "1":
			return "est";
		case "2":
			return "sud_est";
		case "3":
			return "sud";
		case "4":
			return "sud_ouest";
		case "5":
			return "ouest";
	}
};

const mapInclinaison = (value: PanneauxPv): number => {
	switch (value.enum_inclinaison_pv_id) {
		case "1":
			return 10;
		case "2":
			return 30;
		case "3":
			return 60;
		case "4":
			return 80;
	}
};
