import { ventilation } from "@open-dpe-logement/models";
import { resolveId, mapAnneeConstruction } from "../common.js";
import type { Input, Ventilation } from "./types.js";

const enums = {
	type: ventilation.installation.TypeVentilation.enum,
};

type Props = {
	input: Input;
	ventilation: Ventilation;
};

export function mapInstallation(
	props: Props,
): ventilation.installation.Installation {
	const type = mapType(props);
	switch (type) {
		case enums.type.ventilation_ouverture_fenetres:
		case enums.type.ventilation_entrees_air_hautes_basses:
		case enums.type.ventilation_naturelle_conduit_entrees_air_hygroreglables:
		case enums.type.ventilation_naturelle_conduit:
			return mapInstallationNaturelle(props, type);
		case enums.type.vmc_double_flux:
			return mapInstallationVMCDoubleFlux(props);
		case enums.type.puit_climatique:
			return mapInstallationPuitClimatique(props);
		default:
			return mapInstallationAutres(props, type);
	}
}

function mapInstallationNaturelle(
	props: Props,
	type: ventilation.installation.InstallationNaturelle["type"],
): ventilation.installation.InstallationNaturelle {
	return {
		id: mapId(props),
		description: mapDescription(props),
		surface: mapSurface(props),
		type,
		annee_installation: null,
		installation_collective: null,
		echangeur_thermique: null,
	};
}

function mapInstallationVMCDoubleFlux(
	props: Props,
): ventilation.installation.InstallationVMCDoubleFlux {
	return {
		id: mapId(props),
		description: mapDescription(props),
		surface: mapSurface(props),
		type: enums.type.vmc_double_flux,
		annee_installation: mapAnneeInstallation(props),
		installation_collective: mapInstallationCollective(props),
		echangeur_thermique: mapEchangeurThermique(props),
	};
}

function mapInstallationPuitClimatique(
	props: Props,
): ventilation.installation.InstallationPuitClimatique {
	return {
		id: mapId(props),
		description: mapDescription(props),
		surface: mapSurface(props),
		type: enums.type.puit_climatique,
		annee_installation: mapAnneeInstallation(props),
		installation_collective: mapInstallationCollective(props),
		echangeur_thermique: mapEchangeurThermique(props),
	};
}

function mapInstallationAutres(
	props: Props,
	type: ventilation.installation.InstallationMecaniqueAutres["type"],
): ventilation.installation.InstallationMecaniqueAutres {
	return {
		id: mapId(props),
		description: mapDescription(props),
		surface: mapSurface(props),
		type,
		annee_installation: mapAnneeInstallation(props),
		installation_collective: mapInstallationCollective(props),
		echangeur_thermique: null,
	};
}

function mapId(props: Props): string {
	return resolveId(props.ventilation.donnee_entree.reference);
}

function mapDescription(props: Props): string {
	return props.ventilation.donnee_entree.description ?? "Non renseigné";
}

function mapSurface(props: Props): number {
	return props.ventilation.donnee_entree.surface_ventile;
}

function mapType(props: Props): ventilation.installation.TypeVentilation {
	switch (props.ventilation.donnee_entree.enum_type_ventilation_id) {
		case "1":
			return enums.type.ventilation_ouverture_fenetres;
		case "2":
			return enums.type.ventilation_entrees_air_hautes_basses;
		case "3":
		case "4":
		case "5":
		case "6":
			return enums.type.vmc_simple_flux_autoreglable;
		case "7":
		case "8":
		case "9":
			return enums.type.vmc_simple_flux_hygroreglable_a;
		case "10":
		case "11":
		case "12":
			return enums.type.vmc_simple_flux_hygroreglable_gaz;
		case "13":
		case "14":
		case "15":
			return enums.type.vmc_simple_flux_hygroreglable_b;
		case "16":
			return enums.type.vmc_basse_pression_autoreglable;
		case "17":
			return enums.type.vmc_basse_pression_hygroreglable_a;
		case "18":
			return enums.type.vmc_basse_pression_hygroreglable_b;
		case "19":
		case "20":
		case "21":
		case "22":
		case "23":
		case "24":
			return enums.type.vmc_double_flux;
		case "25":
			return enums.type.ventilation_naturelle_conduit;
		case "26":
		case "27":
		case "28":
			return enums.type.ventilation_hybride;
		case "29":
		case "30":
		case "31":
			return enums.type.ventilation_hybride_entrees_air_hygroreglables;
		case "32":
		case "33":
			return enums.type.ventilation_mecanique_conduit;
		case "34":
			return enums.type
				.ventilation_naturelle_conduit_entrees_air_hygroreglables;
		case "35":
		case "36":
		case "37":
		case "38":
			return enums.type.puit_climatique;
	}
}

function mapAnneeInstallation(props: Props): number | null {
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

function mapInstallationCollective(props: Props): boolean {
	switch (props.ventilation.donnee_entree.enum_type_ventilation_id) {
		case "21":
		case "22":
			return true;
		default:
			return false;
	}
}

function mapEchangeurThermique(props: Props): boolean | null {
	switch (props.ventilation.donnee_entree.enum_type_ventilation_id) {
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
