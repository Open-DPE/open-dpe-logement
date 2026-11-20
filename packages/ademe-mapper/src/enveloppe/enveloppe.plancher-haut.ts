import { enveloppe } from "@open-dpe-logement/schemas";
import type { Context, PlancherHaut } from "../context.js";
import {
	mapPositionParoi,
	mapIsolationParoi,
	mapReferenceParoi,
} from "./enveloppe.paroi.js";

type Input = { value: PlancherHaut; ctx: Context };
const kind = "plancher-haut";

export const mapPlancherHaut = ({
	value,
	ctx,
}: Input): enveloppe.plancherHaut.PlancherHautSchema => ({
	reference: mapReferenceParoi({ value, ctx, kind }),
	description: value.donnee_entree.description ?? "Non renseigné",
	configuration: mapConfiguration(value),
	type: mapType(value),
	u: value.donnee_entree.uph_saisi || null,
	u0: value.donnee_entree.uph0_saisi || null,
	inertie: inertie({ value, ctx }),
	annee_construction: null,
	annee_renovation: null,
	position: {
		...mapPositionParoi({ value, ctx, kind }),
		surface: value.donnee_entree.surface_paroi_opaque,
	},
	isolation: mapIsolationParoi({ value, ctx, kind }),
});

const mapConfiguration = (
	value: PlancherHaut,
): enveloppe.plancherHaut.Configuration => {
	switch (value.donnee_entree.enum_type_plancher_haut_id) {
		case "8":
		case "11":
		case "16":
			return enveloppe.plancherHaut.enums.configuration.terrasse;
		case "12":
		case "13":
			return enveloppe.plancherHaut.enums.configuration.rampants;
	}
	switch (value.donnee_entree.enum_type_adjacence_id) {
		case "1":
		case "2":
		case "3":
		case "5":
		case "6":
			return enveloppe.plancherHaut.enums.configuration.rampants;
		default:
			return enveloppe.plancherHaut.enums.configuration.plancher;
	}
};

const mapType = (
	value: PlancherHaut,
): enveloppe.plancherHaut.TypePlancherHaut | null => {
	switch (value.donnee_entree.enum_type_plancher_haut_id) {
		case "1":
		case "15":
			return null;
		case "2":
			return enveloppe.plancherHaut.enums.type.plafond_avec_ou_sans_remplissage;
		case "3":
			return enveloppe.plancherHaut.enums.type
				.plafond_entre_solives_metalliques;
		case "4":
			return enveloppe.plancherHaut.enums.type.plafond_entre_solives_bois;
		case "5":
			return enveloppe.plancherHaut.enums.type
				.plafond_bois_sur_solives_metalliques;
		case "6":
			return enveloppe.plancherHaut.enums.type
				.plafond_bois_sous_solives_metalliques;
		case "7":
			return enveloppe.plancherHaut.enums.type.bardeaux_et_remplissage;
		case "8":
			return enveloppe.plancherHaut.enums.type.dalle_beton;
		case "9":
			return enveloppe.plancherHaut.enums.type.plafond_bois_sur_solives_bois;
		case "10":
			return enveloppe.plancherHaut.enums.type.plafond_bois_sous_solives_bois;
		case "11":
			return enveloppe.plancherHaut.enums.type.plafond_lourd;
		case "12":
			return enveloppe.plancherHaut.enums.type.combles_amenages_sous_rampant;
		case "13":
			return enveloppe.plancherHaut.enums.type.toiture_chaume;
		case "14":
			return enveloppe.plancherHaut.enums.type.plafond_patre;
		case "16":
			return enveloppe.plancherHaut.enums.type.bac_acier;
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
