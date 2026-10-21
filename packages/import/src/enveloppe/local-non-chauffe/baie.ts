import { enveloppe } from "@open-dpe-logement/models";
import type { Ets, BaieEts } from "../types.js";
import { resolveId } from "../../common.js";

type Props = {
	baie: BaieEts;
	ets: Ets;
};

const enums = {
	type_vitrage: enveloppe.baie.TypeVitrage.enum,
	materiau_baie: enveloppe.baie.MateriauBaie.enum,
};

export function mapBaie(props: Props): enveloppe.localNonChauffe.baie.Baie {
	const type = mapTypeVitrage(props);
	switch (type) {
		case enums.type_vitrage.brique_verre:
		case enums.type_vitrage.polycarbonate:
			return mapBaieVitree(props, type);
		default:
			return mapBaieAutre(props, type);
	}
}

export function mapBaieVitree(
	props: Props,
	type: enveloppe.localNonChauffe.baie.BaieVitree["type_vitrage"],
) {
	return {
		id: mapId(props),
		description: mapDescription(props),
		type_vitrage: type,
		rupteur_pont_thermique: mapRupteurPontThermique(props),
		materiau_menuiserie: null,
		position: mapPosition(props),
	};
}

export function mapBaieAutre(
	props: Props,
	type: enveloppe.localNonChauffe.baie.BaieAutre["type_vitrage"],
) {
	return {
		id: mapId(props),
		description: mapDescription(props),
		type_vitrage: type,
		rupteur_pont_thermique: mapRupteurPontThermique(props),
		materiau_menuiserie: mapMateriauMenuiserie(props),
		position: mapPosition(props),
	};
}

function mapPosition(
	props: Props,
): enveloppe.localNonChauffe.baie.Baie["position"] {
	const orientation = mapOrientation(props);
	const value = {
		mitoyennete: enveloppe.common.Mitoyennete.enum.exterieur,
		surface: mapSurface(props),
		inclinaison: mapInclinaison(props),
	};
	return orientation === enveloppe.common.OrientationParoi.enum.horizontale
		? { ...value, orientation, inclinaison: 0 }
		: { ...value, orientation };
}

function mapId(props: Props): enveloppe.localNonChauffe.baie.Baie["id"] {
	return resolveId(props.baie.donnee_entree.reference);
}

function mapDescription(
	props: Props,
): enveloppe.localNonChauffe.baie.Baie["description"] {
	return props.baie.donnee_entree.description ?? "Non renseigné";
}

function mapTypeVitrage(
	props: Props,
): enveloppe.localNonChauffe.baie.Baie["type_vitrage"] {
	switch (props.ets.donnee_entree.tv_coef_transparence_ets_id) {
		case 1:
			return enums.type_vitrage.polycarbonate;
		case 2:
		case 7:
		case 12:
		case 17:
			return enums.type_vitrage.simple_vitrage;
		case 3:
		case 8:
		case 13:
		case 18:
			return enums.type_vitrage.double_vitrage;
		case 4:
		case 9:
		case 14:
		case 19:
			return enums.type_vitrage.double_vitrage_fe;
		case 5:
		case 10:
		case 15:
		case 20:
			return enums.type_vitrage.triple_vitrage;
		case 6:
		case 11:
		case 16:
		case 21:
			return enums.type_vitrage.triple_vitrage_fe;
		default:
			return null;
	}
}

function mapRupteurPontThermique(
	props: Props,
): enveloppe.localNonChauffe.baie.Baie["rupteur_pont_thermique"] {
	switch (props.ets.donnee_entree.tv_coef_transparence_ets_id) {
		case 1:
		case 2:
		case 3:
		case 4:
		case 5:
		case 6:
		case 7:
		case 8:
		case 9:
		case 10:
		case 11:
			return false;
		case 12:
		case 13:
		case 14:
		case 15:
		case 16:
			return true;
		default:
			return null;
	}
}

function mapMateriauMenuiserie(
	props: Props,
): enveloppe.localNonChauffe.baie.Baie["materiau_menuiserie"] {
	switch (props.ets.donnee_entree.tv_coef_transparence_ets_id) {
		case 2:
		case 3:
		case 4:
		case 5:
		case 6:
			return enums.materiau_baie.bois;
		case 7:
		case 8:
		case 9:
		case 10:
		case 11:
			return enums.materiau_baie.pvc;
		case 12:
		case 13:
		case 14:
		case 15:
		case 16:
		case 17:
		case 18:
		case 19:
		case 20:
		case 21:
			return enums.materiau_baie.metal;
		default:
			return null;
	}
}

function mapSurface(
	props: Props,
): enveloppe.localNonChauffe.baie.Position["surface"] {
	return props.baie.donnee_entree.surface_totale_baie;
}

/**
 * Baie horizontale si l'inclinaison OU l'orientation source l'indique (même
 * incohérence possible que pour les baies du logement, cf. enveloppe/baie.ts).
 */
function isHorizontale(props: Props): boolean {
	return (
		props.baie.donnee_entree.enum_inclinaison_vitrage_id === "4" ||
		props.baie.donnee_entree.enum_orientation_id === "5"
	);
}

function mapInclinaison(
	props: Props,
): enveloppe.localNonChauffe.baie.Position["inclinaison"] {
	if (isHorizontale(props)) return 0;
	switch (props.baie.donnee_entree.enum_inclinaison_vitrage_id) {
		case "1":
			return 15;
		case "2":
			return 50;
		case "3":
			return 90;
		case "4":
			return 0;
	}
}

function mapOrientation(
	props: Props,
): enveloppe.localNonChauffe.baie.Position["orientation"] {
	if (isHorizontale(props))
		return enveloppe.common.OrientationParoi.enum.horizontale;
	switch (props.baie.donnee_entree.enum_orientation_id) {
		case "1":
			return enveloppe.common.OrientationParoi.enum.sud;
		case "2":
			return enveloppe.common.OrientationParoi.enum.nord;
		case "3":
			return enveloppe.common.OrientationParoi.enum.est;
		case "4":
			return enveloppe.common.OrientationParoi.enum.ouest;
		case "5":
			return enveloppe.common.OrientationParoi.enum.horizontale;
	}
}
