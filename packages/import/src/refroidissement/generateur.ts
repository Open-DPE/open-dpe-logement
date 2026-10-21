import { refroidissement } from "@open-dpe-logement/schemas";
import type { Input, Climatisation } from "./types.js";
import { resolveId, mapAnneeConstruction } from "../common.js";

type Props = {
	input: Input;
	climatisation: Climatisation;
};

const enums = {
	type: refroidissement.generateur.TypeGenerateur.enum,
	energie: refroidissement.generateur.EnergieRefroidissement.enum,
};

export function mapGenerateur(
	props: Props,
): refroidissement.generateur.Generateur {
	const type = mapType(props);
	switch (type) {
		case enums.type.pac_air_air:
		case enums.type.pac_air_eau:
		case enums.type.pac_eau_eau:
		case enums.type.pac_eau_glycolee_eau:
		case enums.type.pac_geothermique:
		case enums.type.autre_systeme_thermodynamique:
			return mapPac(props, type);
		case enums.type.autre:
			return mapClimatiseur(props, type);
		case enums.type.reseau_froid:
			return mapReseauFroid(props);
	}
}

function mapGenerateurBase(
	props: Props,
): Omit<refroidissement.generateur.Generateur, "type" | "energie"> {
	const { climatisation } = props;
	return {
		id: resolveId(climatisation.donnee_entree.reference),
		description: climatisation.donnee_entree.description ?? "Non renseigné",
		annee_installation: mapAnneeInstallation(props),
		seer: mapSeer(props),
		reseau_froid_id: null,
	};
}

function mapPac(
	props: Props,
	type: refroidissement.generateur.Pac["type"],
): refroidissement.generateur.Pac {
	return {
		...mapGenerateurBase(props),
		type,
		energie: enums.energie.electricite,
		reseau_froid_id: null,
	};
}

function mapReseauFroid(props: Props): refroidissement.generateur.ReseauFroid {
	return {
		...mapGenerateurBase(props),
		type: enums.type.reseau_froid,
		energie: enums.energie.reseau_froid,
		reseau_froid_id: null,
	};
}

function mapClimatiseur(
	props: Props,
	type: refroidissement.generateur.Climatiseur["type"],
): refroidissement.generateur.Climatiseur {
	return {
		...mapGenerateurBase(props),
		type,
		energie: mapEnergieClimatiseur(props),
		reseau_froid_id: null,
	};
}

function mapType(props: Props): refroidissement.generateur.Generateur["type"] {
	switch (props.climatisation.donnee_entree.enum_type_generateur_fr_id) {
		case "1":
		case "2":
		case "3":
			return enums.type.pac_air_air;
		case "4":
		case "5":
		case "6":
		case "7":
			return enums.type.pac_air_eau;
		case "8":
		case "9":
		case "10":
		case "11":
			return enums.type.pac_eau_eau;
		case "12":
		case "13":
		case "14":
		case "15":
			return enums.type.pac_eau_glycolee_eau;
		case "16":
		case "17":
		case "18":
		case "19":
			return enums.type.pac_geothermique;
		case "20":
		case "21":
			return enums.type.autre_systeme_thermodynamique;
		case "22":
			return enums.type.autre;
		case "23":
			return enums.type.reseau_froid;
	}
}

function mapEnergieClimatiseur(
	props: Props,
): refroidissement.generateur.Climatiseur["energie"] {
	switch (props.climatisation.donnee_entree.enum_type_energie_id) {
		case "1":
		case "12":
			return enums.energie.electricite;
		case "2":
			return enums.energie.gaz_naturel;
		case "9":
		case "10":
		case "13":
			return enums.energie.gpl;
	}
	switch (props.climatisation.donnee_entree.enum_type_generateur_fr_id) {
		case "21":
			return enums.energie.gaz_naturel;
		default:
			return enums.energie.electricite;
	}
}

function mapAnneeInstallation(
	props: Props,
): refroidissement.generateur.Generateur["annee_installation"] {
	const annee_construction = mapAnneeConstruction(props.input);
	switch (props.climatisation.donnee_entree.enum_periode_installation_fr_id) {
		case "1":
			return Math.max(annee_construction, 2007);
		case "2":
			return Math.max(annee_construction, 2014);
		case "3":
			return Math.max(annee_construction, 2016);
		default:
			return null;
	}
}

function mapSeer(props: Props): refroidissement.generateur.Generateur["seer"] {
	switch (props.climatisation.donnee_entree.enum_methode_saisie_carac_sys_id) {
		case "6":
		case "8":
			return props.climatisation.donnee_intermediaire.eer
				? props.climatisation.donnee_intermediaire.eer / 0.95
				: null;
		default:
			return null;
	}
}
