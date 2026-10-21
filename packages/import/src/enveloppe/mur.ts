import { enveloppe } from "@open-dpe-logement/models";
import { mapIsolation } from "./paroi/isolation.js";
import type { Input, Mur } from "./types.js";
import { mapPosition } from "./paroi/position.js";
import { resolveId } from "../common.js";

type Props = {
	paroi: Mur;
	input: Input;
	espaces_tampons_solarises: Array<enveloppe.localNonChauffe.LocalNonChauffe>;
};

const enums = {
	materiau: enveloppe.mur.Materiau.enum,
	doublage: enveloppe.mur.Doublage.enum,
	inertie: enveloppe.common.Inertie.enum,
};

export function mapMur(props: Props): enveloppe.mur.Mur {
	return {
		id: mapId(props),
		description: mapDescription(props),
		composants: mapComposants(props),
		doublage: mapDoublage(props),
		enduit_isolant: mapEnduitIsolant(props),
		u: mapU(props),
		u0: mapU0(props),
		inertie: inertie(props),
		annee_construction: null,
		annee_renovation: null,
		position: mapPosition(props),
		isolation: mapIsolation(props),
	};
}

function mapComposants(props: Props): enveloppe.mur.Composant[] {
	const materiau = mapMateriau(props);
	const epaisseur = mapEpaisseur(props);
	const materiau_ancien = mapMateriauAncien(props);

	if (!materiau || !epaisseur) return [];
	if (materiau === enveloppe.mur.Materiau.enum.autres) return [];

	return [
		{
			materiau,
			epaisseur,
			materiau_ancien,
			u0: null,
		},
	];
}

function mapId(props: Props): enveloppe.mur.Mur["id"] {
	return resolveId(props.paroi.donnee_entree.reference);
}

function mapDescription(props: Props): enveloppe.mur.Mur["description"] {
	return props.paroi.donnee_entree.description ?? "Non renseigné";
}

function mapMateriau(props: Props): enveloppe.mur.Composant["materiau"] | null {
	switch (props.paroi.donnee_entree.enum_materiaux_structure_mur_id) {
		case "2":
			return enums.materiau.pierre_moellons;
		case "3":
			return enums.materiau.pierre_moellons_avec_remplissage;
		case "4":
			return enums.materiau.pise_ou_beton_terre;
		case "5":
			return enums.materiau.pan_bois_sans_remplissage;
		case "6":
			return enums.materiau.pan_bois_avec_remplissage;
		case "7":
			return enums.materiau.bois_rondin;
		case "8":
			return enums.materiau.brique_pleine_simple;
		case "9":
			return enums.materiau.brique_pleine_double_avec_lame_air;
		case "10":
			return enums.materiau.brique_creuse;
		case "11":
			return enums.materiau.bloc_beton_plein;
		case "12":
			return enums.materiau.bloc_beton_creux;
		case "13":
			return enums.materiau.beton_banche;
		case "14":
			return enums.materiau.beton_machefer;
		case "15":
			return enums.materiau.brique_terre_cuite_alveolaire;
		case "16":
		case "17":
			return enums.materiau.beton_cellulaire;
		case "18":
		case "24":
		case "26":
			return enums.materiau.ossature_bois_avec_remplissage_isolant;
		case "19":
			return enums.materiau
				.sandwich_beton_isolant_beton_sans_isolation_rapportee;
		case "20":
			return enums.materiau.cloison_platre;
		case "25":
			return enums.materiau.ossature_bois_sans_remplissage;
		case "27":
			return enums.materiau.ossature_bois_avec_remplissage_tout_venant;
		default:
			return null;
	}
}

function mapEpaisseur(
	props: Props,
): enveloppe.mur.Composant["epaisseur"] | null {
	return props.paroi.donnee_entree.epaisseur_structure || null;
}

function mapMateriauAncien(
	props: Props,
): enveloppe.mur.Composant["materiau_ancien"] {
	return "enduit_isolant_paroi_ancienne" in props.paroi.donnee_entree &&
		null != props.paroi.donnee_entree.enduit_isolant_paroi_ancienne
		? props.paroi.donnee_entree.enduit_isolant_paroi_ancienne
		: props.input.logement.meteo.batiment_materiaux_anciens;
}

function mapEnduitIsolant(props: Props): enveloppe.mur.Mur["enduit_isolant"] {
	return "enduit_isolant_paroi_ancienne" in props.paroi.donnee_entree
		? (props.paroi.donnee_entree.enduit_isolant_paroi_ancienne ?? null)
		: null;
}

function mapU(props: Props): enveloppe.mur.Mur["u"] {
	return props.paroi.donnee_entree.umur_saisi || null;
}

function mapU0(props: Props): enveloppe.mur.Mur["u0"] {
	return props.paroi.donnee_entree.umur0_saisi || null;
}

function mapDoublage(props: Props): enveloppe.mur.Mur["doublage"] {
	switch (props.paroi.donnee_entree.enum_type_doublage_id) {
		case "2":
			return enums.doublage.sans_doublage;
		case "3":
			return enums.doublage.lame_air_inferieur_15mm;
		case "4":
			return enums.doublage.lame_air_superieur_15mm;
		case "5":
			return enums.doublage.materiaux_connu;
		default:
			return null;
	}
}

function inertie(props: Props): enveloppe.mur.Mur["inertie"] {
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
