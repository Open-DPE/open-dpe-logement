import { enveloppe } from "@open-dpe-logement/models";
import { mapIsolation } from "./paroi/isolation.js";
import { mapPosition } from "./paroi/position.js";
import type { Input, PlancherHaut } from "./types.js";
import { resolveId } from "../common.js";

export type Props = {
	paroi: PlancherHaut;
	input: Input;
	espaces_tampons_solarises: Array<enveloppe.localNonChauffe.LocalNonChauffe>;
};

const enums = {
	configuration: enveloppe.plancherHaut.ConfigurationPlancherHaut.enum,
	type: enveloppe.plancherHaut.TypePlancherHaut.enum,
	inertie: enveloppe.common.Inertie.enum,
};

export function mapPlancherHaut(
	props: Props,
): enveloppe.plancherHaut.PlancherHaut {
	return {
		id: mapId(props),
		description: mapDescription(props),
		configuration: mapConfiguration(props),
		type: mapType(props),
		u: mapU(props),
		u0: mapU0(props),
		inertie: inertie(props),
		annee_construction: null,
		annee_renovation: null,
		position: mapPosition(props),
		isolation: mapIsolation(props),
	};
}

function mapId(props: Props): enveloppe.plancherHaut.PlancherHaut["id"] {
	return resolveId(props.paroi.donnee_entree.reference);
}

function mapDescription(
	props: Props,
): enveloppe.plancherHaut.PlancherHaut["description"] {
	return props.paroi.donnee_entree.description ?? "Non renseigné";
}

function mapConfiguration(
	props: Props,
): enveloppe.plancherHaut.PlancherHaut["configuration"] {
	switch (props.paroi.donnee_entree.enum_type_plancher_haut_id) {
		case "8":
		case "11":
		case "16":
			return enums.configuration.terrasse;

		case "12":
		case "13":
			return enums.configuration.rampants;
	}
	switch (props.paroi.donnee_entree.enum_type_adjacence_id) {
		case "1":
		case "2":
		case "3":
		case "5":
		case "6":
			return enums.configuration.rampants;
		default:
			return enums.configuration.plancher;
	}
}

function mapType(props: Props): enveloppe.plancherHaut.PlancherHaut["type"] {
	switch (props.paroi.donnee_entree.enum_type_plancher_haut_id) {
		case "1":
			return enums.type.plafond_avec_ou_sans_remplissage;
		case "2":
			return enums.type.plafond_entre_solives_metalliques;
		case "3":
			return enums.type.plafond_entre_solives_bois;
		case "4":
			return enums.type.plafond_bois_sur_solives_metalliques;
		case "5":
			return enums.type.plafond_bois_sous_solives_metalliques;
		case "6":
			return enums.type.bardeaux_et_remplissage;
		case "7":
			return enums.type.plafond_bois_sur_solives_bois;
		case "8":
			return enums.type.plafond_bois_sous_solives_bois;
		case "9":
			return enums.type.dalle_beton;
		case "10":
			return enums.type.plafond_lourd;
		case "11":
			return enums.type.combles_amenages_sous_rampant;
		case "12":
			return enums.type.toiture_chaume;
		case "13":
			return enums.type.plafond_patre;
		case "14":
			return enums.type.bac_acier;
		default:
			return null;
	}
}

function mapU(props: Props): enveloppe.plancherHaut.PlancherHaut["u"] {
	return props.paroi.donnee_entree.uph_saisi || null;
}

function mapU0(props: Props): enveloppe.plancherHaut.PlancherHaut["u0"] {
	return props.paroi.donnee_entree.uph0_saisi || null;
}

function inertie(props: Props): enveloppe.plancherHaut.PlancherHaut["inertie"] {
	if ("paroi_lourde" in props.paroi.donnee_entree) {
		switch (props.paroi.donnee_entree.paroi_lourde) {
			case true:
				return enums.inertie.lourde;
			case false:
				return enums.inertie.legere;
		}
	}
	return null;
}
