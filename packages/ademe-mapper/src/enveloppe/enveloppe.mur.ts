import { enveloppe } from "@open-dpe-logement/schemas";
import type { Context, Mur } from "../context.js";
import {
	mapPositionParoi,
	mapIsolationParoi,
	mapReferenceParoi,
} from "./enveloppe.paroi.js";

type Input = { value: Mur; ctx: Context };
const kind = "mur";

export const mapMur = ({ value, ctx }: Input): enveloppe.mur.MurSchema => ({
	reference: mapReferenceParoi({ value, ctx, kind }),
	description: value.donnee_entree.description ?? "Non renseigné",
	composants: mapComposants({ value, ctx }),
	doublage: mapDoublage(value),
	enduit_isolant:
		"enduit_isolant_paroi_ancienne" in value.donnee_entree
			? (value.donnee_entree.enduit_isolant_paroi_ancienne ?? null)
			: null,
	u: value.donnee_entree.umur_saisi || null,
	u0: value.donnee_entree.umur0_saisi || null,
	inertie: inertie({ value, ctx }),
	annee_construction: null,
	annee_renovation: null,
	position: {
		...mapPositionParoi({ value, ctx, kind }),
		surface: value.donnee_entree.surface_paroi_opaque,
	},
	isolation: mapIsolationParoi({ value, ctx, kind }),
});

const mapComposants = ({
	value,
	ctx,
}: Input): enveloppe.mur.ComposantSchema[] => {
	const materiau = mapMateriau(value);
	const epaisseur = value.donnee_entree.epaisseur_structure || null;
	const materiau_ancien =
		"enduit_isolant_paroi_ancienne" in value.donnee_entree &&
		null != value.donnee_entree.enduit_isolant_paroi_ancienne
			? value.donnee_entree.enduit_isolant_paroi_ancienne
			: ctx.data.logement.meteo.batiment_materiaux_anciens;

	if (
		!materiau ||
		!epaisseur ||
		materiau === enveloppe.mur.enums.materiau.autres
	)
		return [];

	return [
		{
			materiau,
			epaisseur,
			materiau_ancien,
			u0: null,
		},
	];
};

const mapMateriau = (value: Mur): enveloppe.mur.Materiau | null => {
	switch (value.donnee_entree.enum_materiaux_structure_mur_id) {
		case "2":
			return enveloppe.mur.enums.materiau.pierre_moellons;
		case "3":
			return enveloppe.mur.enums.materiau.pierre_moellons_avec_remplissage;
		case "4":
			return enveloppe.mur.enums.materiau.pise_ou_beton_terre;
		case "5":
			return enveloppe.mur.enums.materiau.pan_bois_sans_remplissage;
		case "6":
			return enveloppe.mur.enums.materiau.pan_bois_avec_remplissage;
		case "7":
			return enveloppe.mur.enums.materiau.bois_rondin;
		case "8":
			return enveloppe.mur.enums.materiau.brique_pleine_simple;
		case "9":
			return enveloppe.mur.enums.materiau.brique_pleine_double_avec_lame_air;
		case "10":
			return enveloppe.mur.enums.materiau.brique_creuse;
		case "11":
			return enveloppe.mur.enums.materiau.bloc_beton_plein;
		case "12":
			return enveloppe.mur.enums.materiau.bloc_beton_creux;
		case "13":
			return enveloppe.mur.enums.materiau.beton_banche;
		case "14":
			return enveloppe.mur.enums.materiau.beton_machefer;
		case "15":
			return enveloppe.mur.enums.materiau.brique_terre_cuite_alveolaire;
		case "16":
		case "17":
			return enveloppe.mur.enums.materiau.beton_cellulaire;
		case "18":
		case "24":
		case "26":
			return enveloppe.mur.enums.materiau
				.ossature_bois_avec_remplissage_isolant;
		case "19":
			return enveloppe.mur.enums.materiau
				.sandwich_beton_isolant_beton_sans_isolation_rapportee;
		case "20":
			return enveloppe.mur.enums.materiau.cloison_platre;
		case "25":
			return enveloppe.mur.enums.materiau.ossature_bois_sans_remplissage;
		case "27":
			return enveloppe.mur.enums.materiau
				.ossature_bois_avec_remplissage_tout_venant;
		default:
			return null;
	}
};

const mapDoublage = (value: Mur): enveloppe.mur.Doublage | null => {
	switch (value.donnee_entree.enum_type_doublage_id) {
		case "2":
			return enveloppe.mur.enums.doublage.sans_doublage;
		case "3":
			return enveloppe.mur.enums.doublage.lame_air_inferieur_15mm;
		case "4":
			return enveloppe.mur.enums.doublage.lame_air_superieur_15mm;
		case "5":
			return enveloppe.mur.enums.doublage.materiaux_connu;
		default:
			return null;
	}
};

const inertie = ({ value }: Input): enveloppe.paroi.Inertie | null => {
	if ("paroi_lourde" in value.donnee_entree) {
		switch (value.donnee_entree.paroi_lourde) {
			case true:
				return enveloppe.paroi.enums.inertie.lourde;
			case false:
				return enveloppe.paroi.enums.inertie.legere;
		}
	}
	return null;
};
