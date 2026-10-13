import { ventilation } from "@open-dpe-logement/models";
import { resolveId } from "../common.js";
import { mapAnneeConstruction } from "../batiment/batiment.js";
import type { Input, Ventilation } from "./types.js";
import { MappingError } from "../errors.js";

const TypeVentilation = ventilation.installation.TypeVentilation;

export function mapInstallation(props: {
	input: Input;
	ventilation: Ventilation;
}): ventilation.installation.Installation {
	const value: ventilation.installation.InstallationBase = {
		id: mapId(props.ventilation),
		description: mapDescription(props.ventilation),
		surface: mapSurface(props.ventilation),
		type: mapType(props.ventilation),
		annee_installation: mapAnneeInstallation(props),
		installation_collective: mapInstallationCollective(props.ventilation),
		echangeur_thermique: mapEchangeurThermique(props.ventilation),
	};

	if (!ventilation.installation.isInstallation(value))
		throw new MappingError("ventilation.installation.type", props);

	return value;
}

export function mapId(
	props: Ventilation,
): ventilation.installation.Installation["id"] {
	return resolveId(props.donnee_entree.reference);
}

export function mapDescription(
	props: Ventilation,
): ventilation.installation.Installation["description"] {
	return props.donnee_entree.description ?? "Non renseigné";
}

export function mapSurface(
	props: Ventilation,
): ventilation.installation.Installation["surface"] {
	return props.donnee_entree.surface_ventile;
}

export function mapType(
	props: Ventilation,
): ventilation.installation.Installation["type"] {
	switch (props.donnee_entree.enum_type_ventilation_id) {
		case "1":
			return TypeVentilation.enum.ventilation_ouverture_fenetres;
		case "2":
			return TypeVentilation.enum.ventilation_entrees_air_hautes_basses;
		case "3":
		case "4":
		case "5":
		case "6":
			return TypeVentilation.enum.vmc_simple_flux_autoreglable;
		case "7":
		case "8":
		case "9":
			return TypeVentilation.enum.vmc_simple_flux_hygroreglable_a;
		case "10":
		case "11":
		case "12":
			return TypeVentilation.enum.vmc_simple_flux_hygroreglable_gaz;
		case "13":
		case "14":
		case "15":
			return TypeVentilation.enum.vmc_simple_flux_hygroreglable_b;
		case "16":
			return TypeVentilation.enum.vmc_basse_pression_autoreglable;
		case "17":
			return TypeVentilation.enum.vmc_basse_pression_hygroreglable_a;
		case "18":
			return TypeVentilation.enum.vmc_basse_pression_hygroreglable_b;
		case "19":
		case "20":
		case "21":
		case "22":
		case "23":
		case "24":
			return TypeVentilation.enum.vmc_double_flux;
		case "25":
			return TypeVentilation.enum.ventilation_naturelle_conduit;
		case "26":
		case "27":
		case "28":
			return TypeVentilation.enum.ventilation_hybride;
		case "29":
		case "30":
		case "31":
			return TypeVentilation.enum
				.ventilation_hybride_entrees_air_hygroreglables;
		case "32":
		case "33":
			return TypeVentilation.enum.ventilation_mecanique_conduit;
		case "34":
			return TypeVentilation.enum
				.ventilation_naturelle_conduit_entrees_air_hygroreglables;
		case "35":
		case "36":
		case "37":
		case "38":
			return TypeVentilation.enum.puit_climatique;
	}
}

export function mapAnneeInstallation(props: {
	input: Input;
	ventilation: Ventilation;
}): ventilation.installation.Installation["annee_installation"] {
	const annee_construction = mapAnneeConstruction(props.input);

	switch (props.ventilation.donnee_entree.enum_type_ventilation_id) {
		case "3":
			return Math.max(annee_construction, 1981);

		case "4":
		case "7":
		case "10":
		case "13":
		case "26":
		case "29":
			return Math.max(annee_construction, 2000);

		case "5":
		case "8":
		case "11":
		case "14":
		case "19":
		case "21":
		case "23":
		case "27":
		case "30":
		case "32":
		case "35":
		case "37":
			return Math.max(annee_construction, 2012);

		case "6":
		case "9":
		case "12":
		case "15":
		case "20":
		case "22":
		case "24":
		case "28":
		case "31":
		case "33":
		case "36":
		case "38":
			return Math.max(annee_construction, 2013);

		default:
			return null;
	}
}

export function mapInstallationCollective(
	props: Ventilation,
): ventilation.installation.Installation["installation_collective"] {
	switch (props.donnee_entree.enum_type_ventilation_id) {
		case "1":
		case "2":
		case "25":
		case "34":
			return null;

		case "21":
		case "22":
			return true;

		default:
			return false;
	}
}

export function mapEchangeurThermique(
	props: Ventilation,
): ventilation.installation.Installation["echangeur_thermique"] {
	switch (props.donnee_entree.enum_type_ventilation_id) {
		case "19":
		case "20":
		case "21":
		case "22":
		case "37":
		case "38":
			return true;

		case "23":
		case "24":
		case "35":
		case "36":
			return false;

		default:
			return null;
	}
}
