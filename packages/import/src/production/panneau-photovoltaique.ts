import { production } from "@open-dpe-logement/models";
import { createId } from "../common.js";
import type { PanneauxPv } from "./types.js";

export function mapPanneauPhotovoltaique(
	props: PanneauxPv,
): production.panneauPhotovoltaique.PanneauPhotovoltaique {
	return {
		id: createId(),
		description: "Non renseigné",
		orientation: mapOrientation(props),
		inclinaison: mapInclinaison(props),
		modules: mapModules(props),
		surface: mapSurface(props),
		installation_collective: mapInstallationCollective(props),
	};
}

function mapOrientation(
	props: PanneauxPv,
): production.panneauPhotovoltaique.PanneauPhotovoltaique["orientation"] {
	switch (props.enum_orientation_pv_id) {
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
}

function mapInclinaison(
	props: PanneauxPv,
): production.panneauPhotovoltaique.PanneauPhotovoltaique["inclinaison"] {
	switch (props.enum_inclinaison_pv_id) {
		case "1":
			return 10;
		case "2":
			return 30;
		case "3":
			return 60;
		case "4":
			return 80;
	}
}

function mapModules(
	props: PanneauxPv,
): production.panneauPhotovoltaique.PanneauPhotovoltaique["modules"] {
	return props.nombre_module || 1;
}

function mapSurface(
	props: PanneauxPv,
): production.panneauPhotovoltaique.PanneauPhotovoltaique["surface"] {
	return props.surface_totale_capteurs || null;
}

function mapInstallationCollective(
	props: PanneauxPv,
): production.panneauPhotovoltaique.PanneauPhotovoltaique["installation_collective"] {
	return !props.ratio_virtualisation || props.ratio_virtualisation > 0;
}
