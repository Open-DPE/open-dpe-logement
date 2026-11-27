import type { PanneauxPv } from "../context.js";
import { createReference, invalide } from "../utils.js";

import {
	type PanneauPhotovoltaiqueDto,
	Orientation,
} from "@open-dpe-logement/schemas/production/panneau-photovoltaique";

export const mapPanneauPhotovoltaique = (
	value: PanneauxPv,
): PanneauPhotovoltaiqueDto => ({
	reference: createReference("panneau-photovoltaique", value.index),
	description: "Non renseigné",
	orientation: mapOrientation(value),
	inclinaison: mapInclinaison(value),
	modules: mapModules(value),
	surface: value.surface_totale_capteurs || null,
	installation_collective:
		null != value.ratio_virtualisation && value.ratio_virtualisation > 0,
});

/** Surface d'un module (3CL-DPE 2021, §16.2), en m². */
const SURFACE_MODULE = 1.6;

/**
 * Nombre de modules, à défaut déduit de la surface totale des capteurs (seule
 * retenue par la méthode lorsqu'elle est connue).
 */
const mapModules = (value: PanneauxPv): number => {
	if (value.nombre_module) return value.nombre_module;
	if (value.surface_totale_capteurs)
		return Math.max(
			Math.round(value.surface_totale_capteurs / SURFACE_MODULE),
			1,
		);
	return invalide();
};

const mapOrientation = (value: PanneauxPv): Orientation => {
	switch (value.enum_orientation_pv_id) {
		case "1":
			return Orientation.est;
		case "2":
			return Orientation.sud_est;
		case "3":
			return Orientation.sud;
		case "4":
			return Orientation.sud_ouest;
		case "5":
			return Orientation.ouest;
	}

	switch (value.tv_coef_orientation_pv_id) {
		case 1:
		case 6:
		case 11:
		case 16:
			return Orientation.est;
		case 2:
		case 7:
		case 12:
		case 17:
			return Orientation.sud_est;
		case 3:
		case 8:
		case 13:
		case 18:
			return Orientation.sud;
		case 4:
		case 9:
		case 14:
		case 19:
			return Orientation.sud_ouest;
		case 5:
		case 10:
		case 15:
		case 20:
			return Orientation.ouest;
	}
	return invalide();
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
	switch (value.tv_coef_orientation_pv_id) {
		case 1:
		case 2:
		case 3:
		case 4:
		case 5:
			return 10;
		case 6:
		case 7:
		case 8:
		case 9:
		case 10:
			return 30;
		case 11:
		case 12:
		case 13:
		case 14:
		case 15:
			return 60;
		case 16:
		case 17:
		case 18:
		case 19:
		case 20:
			return 80;
	}
	return invalide();
};
