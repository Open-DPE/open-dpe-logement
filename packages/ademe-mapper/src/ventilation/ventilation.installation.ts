import type { Context, Ventilation } from "../context.js";
import { createReference } from "../utils.js";

import {
	type InstallationDto,
	TypeVentilation,
} from "@open-dpe-logement/schemas/ventilation/installation";

type Input = { value: Ventilation; ctx: Context };

export const mapInstallation = ({ value, ctx }: Input): InstallationDto => {
	const common = {
		reference: createReference(
			"installation",
			value.index,
			value.donnee_entree.reference,
		),
		description: value.donnee_entree.description ?? "Non renseigné",
		surface: value.donnee_entree.surface_ventile,
	};

	const type = mapType(value);

	switch (type) {
		case TypeVentilation.ventilation_ouverture_fenetres:
		case TypeVentilation.ventilation_entrees_air_hautes_basses:
		case TypeVentilation.ventilation_naturelle_conduit_entrees_air_hygroreglables:
		case TypeVentilation.ventilation_naturelle_conduit:
			return { ...common, type };
		case TypeVentilation.vmc_double_flux:
		case TypeVentilation.puits_climatique:
			return {
				...common,
				type,
				annee_installation: mapAnneeInstallation({ value, ctx }),
				installation_collective: mapInstallationCollective(value),
				echangeur_thermique: mapEchangeurThermique(value),
			};
		default:
			return {
				...common,
				type,
				annee_installation: mapAnneeInstallation({ value, ctx }),
				installation_collective: mapInstallationCollective(value),
			};
	}
};

const mapType = (value: Ventilation): TypeVentilation => {
	switch (value.donnee_entree.enum_type_ventilation_id) {
		case "1":
			return TypeVentilation.ventilation_ouverture_fenetres;
		case "2":
			return TypeVentilation.ventilation_entrees_air_hautes_basses;
		case "3":
		case "4":
		case "5":
		case "6":
			return TypeVentilation.vmc_simple_flux_autoreglable;
		case "7":
		case "8":
		case "9":
			return TypeVentilation.vmc_simple_flux_hygroreglable_a;
		case "10":
		case "11":
		case "12":
			return TypeVentilation.vmc_simple_flux_hygroreglable_gaz;
		case "13":
		case "14":
		case "15":
			return TypeVentilation.vmc_simple_flux_hygroreglable_b;
		case "16":
			return TypeVentilation.vmc_basse_pression_autoreglable;
		case "17":
			return TypeVentilation.vmc_basse_pression_hygroreglable_a;
		case "18":
			return TypeVentilation.vmc_basse_pression_hygroreglable_b;
		case "19":
		case "20":
		case "21":
		case "22":
		case "23":
		case "24":
			return TypeVentilation.vmc_double_flux;
		case "25":
			return TypeVentilation.ventilation_naturelle_conduit;
		case "26":
		case "27":
		case "28":
			return TypeVentilation.ventilation_hybride;
		case "29":
		case "30":
		case "31":
			return TypeVentilation.ventilation_hybride_entrees_air_hygroreglables;
		case "32":
		case "33":
			return TypeVentilation.ventilation_mecanique_conduit;
		case "34":
			return TypeVentilation.ventilation_naturelle_conduit_entrees_air_hygroreglables;
		case "35":
		case "36":
		case "37":
		case "38":
			return TypeVentilation.puits_climatique;
	}
};

const mapAnneeInstallation = ({ value, ctx }: Input): number | null => {
	const { annee_construction } = ctx;
	switch (value.donnee_entree.enum_type_ventilation_id) {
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
};

const mapInstallationCollective = (value: Ventilation): boolean => {
	switch (value.donnee_entree.enum_type_ventilation_id) {
		case "21":
		case "22":
			return true;
		default:
			return false;
	}
};

const mapEchangeurThermique = (value: Ventilation): boolean | null => {
	switch (value.donnee_entree.enum_type_ventilation_id) {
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
};
