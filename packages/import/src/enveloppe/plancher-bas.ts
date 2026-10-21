import { enveloppe } from "@open-dpe-logement/models";
import { mapIsolation } from "./paroi/isolation.js";
import type { Input, PlancherBas } from "./types.js";
import { mapPosition as mapPositionParoi } from "./paroi/position.js";
import { resolveId } from "../common.js";

type Props = {
	paroi: PlancherBas;
	input: Input;
	espaces_tampons_solarises: Array<enveloppe.localNonChauffe.LocalNonChauffe>;
};

const enums = {
	mitoyennete: enveloppe.common.Mitoyennete.enum,
	type: enveloppe.plancherBas.TypePlancherBas.enum,
	inertie: enveloppe.common.Inertie.enum,
};

export function mapPlancherBas(
	props: Props,
): enveloppe.plancherBas.PlancherBas {
	return {
		id: mapId(props),
		description: mapDescription(props),
		type: mapType(props),
		u: mapU(props),
		u0: mapU0(props),
		inertie: mapInertie(props),
		annee_construction: null,
		annee_renovation: null,
		position: mapPosition(props),
		isolation: mapIsolation(props),
	};
}

function mapPosition(props: Props): enveloppe.plancherBas.Position {
	const value = {
		...mapPositionParoi(props),
		surface_ue: null,
		perimetre_ue: null,
	};
	switch (value.mitoyennete) {
		case enums.mitoyennete.vide_sanitaire:
		case enums.mitoyennete.terre_plein:
		case enums.mitoyennete.sous_sol_non_chauffe:
			return {
				...value,
				mitoyennete: value.mitoyennete,
				local_non_chauffe_id: null,
				surface_ue: mapSurfaceUe(props),
				perimetre_ue: mapPerimetreUe(props),
			};
		case enveloppe.common.Mitoyennete.enum.local_non_chauffe:
			return value;
		default:
			return {
				...value,
				mitoyennete: value.mitoyennete,
				local_non_chauffe_id: null,
			};
	}
}

function mapId(props: Props): enveloppe.plancherBas.PlancherBas["id"] {
	return resolveId(props.paroi.donnee_entree.reference);
}

function mapDescription(
	props: Props,
): enveloppe.plancherBas.PlancherBas["description"] {
	return props.paroi.donnee_entree.description ?? "Non renseigné";
}

function mapType(props: Props): enveloppe.plancherBas.PlancherBas["type"] {
	switch (props.paroi.donnee_entree.enum_type_plancher_bas_id) {
		case "1":
			return enums.type.plancher_avec_ou_sans_remplissage;
		case "2":
			return enums.type.plancher_entre_solives_metalliques;
		case "3":
			return enums.type.plancher_entre_solives_bois;
		case "4":
			return enums.type.plancher_bois_sur_solives_metalliques;
		case "5":
			return enums.type.bardeaux_et_remplissage;
		case "6":
			return enums.type.voutains_sur_solives_metalliques;
		case "7":
			return enums.type.voutains_briques_ou_moellons;
		case "8":
			return enums.type.dalle_beton;
		case "9":
			return enums.type.plancher_bois_sur_solives_bois;
		case "10":
			return enums.type
				.plancher_lourd_type_entrevous_terre_cuite_ou_poutrelles_beton;
		case "11":
			return enums.type.plancher_entrevous_isolant;
		case "12":
			return enums.type.plancher_entrevous_isolant;
		default:
			return null;
	}
}

function mapU(props: Props): enveloppe.plancherBas.PlancherBas["u"] {
	return props.paroi.donnee_entree.upb_saisi || null;
}

function mapU0(props: Props): enveloppe.plancherBas.PlancherBas["u0"] {
	return props.paroi.donnee_entree.upb0_saisi || null;
}

function mapInertie(
	props: Props,
): enveloppe.plancherBas.PlancherBas["inertie"] {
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

function mapSurfaceUe(props: Props): number {
	return (
		props.paroi.donnee_entree.surface_ue ||
		props.paroi.donnee_entree.surface_paroi_opaque
	);
}

function mapPerimetreUe(props: Props): number {
	return (
		props.paroi.donnee_entree.perimetre_ue ||
		(props.paroi.donnee_entree.surface_ue
			? props.paroi.donnee_entree.surface_ue / 4
			: props.paroi.donnee_entree.surface_paroi_opaque / 4)
	);
}
