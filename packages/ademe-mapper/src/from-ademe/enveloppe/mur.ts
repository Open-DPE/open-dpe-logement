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

const Materiau = enveloppe.mur.Materiau;
const Doublage = enveloppe.mur.Doublage;
const Inertie = enveloppe.common.Inertie;

export function mapMur(props: Props): enveloppe.mur.Mur {
	return {
		id: mapId(props.paroi),
		description: mapDescription(props.paroi),
		composants: mapComposants(props),
		doublage: mapDoublage(props.paroi),
		enduit_isolant: mapEnduitIsolant(props.paroi),
		u: mapU(props.paroi),
		u0: mapU0(props.paroi),
		inertie: inertie(props.paroi),
		annee_construction: null,
		annee_renovation: null,
		position: mapPosition(props),
		isolation: mapIsolation(props),
	};
}

export function mapComposants(props: Props): enveloppe.mur.Composant[] {
	const materiau = mapMateriau(props.paroi);
	const epaisseur = mapEpaisseur(props.paroi);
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

export function mapId(props: Props["paroi"]): enveloppe.mur.Mur["id"] {
	return resolveId(props.donnee_entree.reference);
}

export function mapDescription(
	props: Props["paroi"],
): enveloppe.mur.Mur["description"] {
	return props.donnee_entree.description ?? "Non renseigné";
}

export function mapMateriau(
	props: Props["paroi"],
): enveloppe.mur.Composant["materiau"] | null {
	switch (props.donnee_entree.enum_materiaux_structure_mur_id) {
		case "2":
			return Materiau.enum.pierre_moellons;
		case "3":
			return Materiau.enum.pierre_moellons_avec_remplissage;
		case "4":
			return Materiau.enum.pise_ou_beton_terre;
		case "5":
			return Materiau.enum.pan_bois_sans_remplissage;
		case "6":
			return Materiau.enum.pan_bois_avec_remplissage;
		case "7":
			return Materiau.enum.bois_rondin;
		case "8":
			return Materiau.enum.brique_pleine_simple;
		case "9":
			return Materiau.enum.brique_pleine_double_avec_lame_air;
		case "10":
			return Materiau.enum.brique_creuse;
		case "11":
			return Materiau.enum.bloc_beton_plein;
		case "12":
			return Materiau.enum.bloc_beton_creux;
		case "13":
			return Materiau.enum.beton_banche;
		case "14":
			return Materiau.enum.beton_machefer;
		case "15":
			return Materiau.enum.brique_terre_cuite_alveolaire;
		case "16":
		case "17":
			return Materiau.enum.beton_cellulaire;
		case "18":
		case "24":
		case "26":
			return Materiau.enum.ossature_bois_avec_remplissage_isolant;
		case "19":
			return Materiau.enum
				.sandwich_beton_isolant_beton_sans_isolation_rapportee;
		case "20":
			return Materiau.enum.cloison_platre;
		case "25":
			return Materiau.enum.ossature_bois_sans_remplissage;
		case "27":
			return Materiau.enum.ossature_bois_avec_remplissage_tout_venant;
		default:
			return null;
	}
}

export function mapEpaisseur(
	props: Props["paroi"],
): enveloppe.mur.Composant["epaisseur"] | null {
	return props.donnee_entree.epaisseur_structure || null;
}

export function mapMateriauAncien(
	props: Props,
): enveloppe.mur.Composant["materiau_ancien"] {
	return "enduit_isolant_paroi_ancienne" in props.paroi.donnee_entree &&
		null != props.paroi.donnee_entree.enduit_isolant_paroi_ancienne
		? props.paroi.donnee_entree.enduit_isolant_paroi_ancienne
		: props.input.logement.meteo.batiment_materiaux_anciens;
}

export function mapEnduitIsolant(
	props: Props["paroi"],
): enveloppe.mur.Mur["enduit_isolant"] {
	return "enduit_isolant_paroi_ancienne" in props.donnee_entree
		? (props.donnee_entree.enduit_isolant_paroi_ancienne ?? null)
		: null;
}

export function mapU(props: Props["paroi"]): enveloppe.mur.Mur["u"] {
	return props.donnee_entree.umur_saisi || null;
}

export function mapU0(props: Props["paroi"]): enveloppe.mur.Mur["u0"] {
	return props.donnee_entree.umur0_saisi || null;
}

export function mapDoublage(
	props: Props["paroi"],
): enveloppe.mur.Mur["doublage"] {
	switch (props.donnee_entree.enum_type_doublage_id) {
		case "2":
			return Doublage.enum.sans_doublage;
		case "3":
			return Doublage.enum.lame_air_inferieur_15mm;
		case "4":
			return Doublage.enum.lame_air_superieur_15mm;
		case "5":
			return Doublage.enum.materiaux_connu;
		default:
			return null;
	}
}

export function inertie(
	props: Props["paroi"],
): enveloppe.mur.Mur["inertie"] {
	if ("paroi_lourde" in props.donnee_entree) {
		switch (props.donnee_entree.paroi_lourde) {
			case true:
				return Inertie.enum.lourde;
			case false:
				return Inertie.enum.legere;
		}
	}
	return null;
}
