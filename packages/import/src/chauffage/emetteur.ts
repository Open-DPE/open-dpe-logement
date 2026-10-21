import { chauffage } from "@open-dpe-logement/models";

import type {
	Input,
	InstallationChauffage,
	EmetteurChauffage,
} from "./types.js";

import { mapAnneeEtablissement, resolveId } from "../common.js";
import { supportsEmetteur } from "./common.js";

type Props = {
	input: Input;
	installation: InstallationChauffage;
	emetteur: EmetteurChauffage;
};

/**
 * Retourne `null` si l'émetteur d'origine est un émetteur direct ou un émetteur d'air chaud
 */
export function mapEmetteur(props: Props): chauffage.emetteur.Emetteur | null {
	const type = mapType(props);
	if (type === null) return null;
	return {
		id: mapID(props),
		description: mapDescription(props),
		type,
		temperature_distribution: mapTemperatureDistribution(props),
		robinet_thermostatique: mapRobinetThermostatique(props),
		annee_installation: mapAnneeInstallation(props),
	};
}

function mapID(props: Props): chauffage.emetteur.Emetteur["id"] {
	return resolveId(props.emetteur.donnee_entree.reference);
}

function mapDescription(
	props: Props,
): chauffage.emetteur.Emetteur["description"] {
	return props.emetteur.donnee_entree.description ?? "Non renseigné";
}

function mapType(props: Props): chauffage.emetteur.Emetteur["type"] | null {
	const enum_type_emission_distribution_id =
		props.emetteur.donnee_entree.enum_type_emission_distribution_id;

	if (!supportsEmetteur(enum_type_emission_distribution_id)) return null;

	switch (enum_type_emission_distribution_id) {
		case "11":
		case "12":
		case "13":
		case "14":
		case "43":
			return chauffage.emetteur.Type.enum.plancher_chauffant;
		case "15":
		case "16":
		case "17":
		case "18":
		case "44":
			return chauffage.emetteur.Type.enum.plafond_chauffant;
		case "24":
		case "25":
		case "26":
		case "27":
		case "28":
		case "29":
		case "30":
		case "31":
			return chauffage.emetteur.Type.enum.radiateur_monotube;
		case "32":
		case "33":
		case "34":
		case "35":
		case "36":
		case "37":
		case "38":
		case "39":
			return chauffage.emetteur.Type.enum.radiateur_bitube;
		case "41":
		case "45":
			return chauffage.emetteur.Type.enum.radiateur;
	}
}

function mapTemperatureDistribution(
	props: Props,
): chauffage.emetteur.Emetteur["temperature_distribution"] {
	switch (props.emetteur.donnee_entree.enum_temp_distribution_ch_id) {
		case "2":
			return chauffage.TemperatureDistribution.enum.basse;
		case "3":
			return chauffage.TemperatureDistribution.enum.moyenne;
		case "4":
			return chauffage.TemperatureDistribution.enum.haute;
	}

	switch (props.emetteur.donnee_entree.enum_type_emission_distribution_id) {
		case "12":
		case "14":
		case "16":
		case "18":
		case "25":
		case "27":
		case "29":
		case "31":
		case "33":
		case "35":
		case "37":
		case "39":
			return chauffage.TemperatureDistribution.enum.moyenne;
		case "11":
		case "13":
		case "15":
		case "17":
		case "24":
		case "26":
		case "28":
		case "30":
		case "32":
		case "34":
		case "36":
		case "38":
			return chauffage.TemperatureDistribution.enum.haute;
		default:
			return null;
	}
}

function mapRobinetThermostatique(
	props: Props,
): chauffage.emetteur.Emetteur["robinet_thermostatique"] {
	switch (props.emetteur.donnee_entree.enum_type_emission_distribution_id) {
		case "28":
		case "29":
		case "30":
		case "31":
		case "36":
		case "37":
		case "38":
		case "39":
			return true;
		case "24":
		case "25":
		case "26":
		case "27":
		case "32":
		case "33":
		case "34":
		case "35":
			return false;
		default:
			return false;
	}
}

function mapAnneeInstallation(
	props: Props,
): chauffage.emetteur.Emetteur["annee_installation"] {
	switch (props.emetteur.donnee_entree.enum_periode_installation_emetteur_id) {
		case "1":
			return 1980;
		case "2":
			return 2000;
		case "3":
			return mapAnneeEtablissement(props.input);
		default:
			return null;
	}
}
