import type { Context, PlancherHaut } from "../context.js";
import {
	mapPositionParoi,
	mapInertieParoi,
	mapIsolationParoi,
	mapReferenceParoi,
} from "./enveloppe.paroi.js";

import { TypeParoi } from "@open-dpe-logement/schemas/enveloppe/paroi";
import {
	type PlancherHautDto,
	Configuration,
	TypePlancherHaut,
} from "@open-dpe-logement/schemas/enveloppe/plancher-haut";

type Input = { value: PlancherHaut; ctx: Context };
const kind = TypeParoi.plancher_haut;

export const mapPlancherHaut = ({ value, ctx }: Input): PlancherHautDto => ({
	reference: mapReferenceParoi({ value, ctx, kind }),
	description: value.donnee_entree.description ?? "Non renseigné",
	configuration: mapConfiguration(value),
	type: mapType(value),
	u: value.donnee_entree.uph_saisi || null,
	u0: value.donnee_entree.uph0_saisi || null,
	inertie: mapInertieParoi(value),
	annee_construction: null,
	annee_renovation: null,
	position: {
		...mapPositionParoi({ value, ctx, kind }),
		surface: value.donnee_entree.surface_paroi_opaque,
	},
	isolation: mapIsolationParoi({ value, ctx, kind }),
});

/**
 * - Rampants : combles aménagés et chaume ; par défaut sans local adjacent
 * - Terrasse : dalle béton, plafond lourd et bac acier sans local adjacent
 * - Plancher : local adjacent (combles perdus, autre local...)
 */
const mapConfiguration = (value: PlancherHaut): Configuration => {
	switch (value.donnee_entree.enum_type_plancher_haut_id) {
		case "12":
		case "13":
			return Configuration.rampants;
	}
	switch (value.donnee_entree.enum_type_adjacence_id) {
		case "1":
		case "2":
		case "3":
		case "5":
		case "6":
			return isTerrasse(value)
				? Configuration.terrasse
				: Configuration.rampants;
		default:
			return Configuration.plancher;
	}
};

const isTerrasse = (value: PlancherHaut): boolean => {
	switch (value.donnee_entree.enum_type_plancher_haut_id) {
		case "8":
		case "11":
		case "16":
			return true;
		default:
			return false;
	}
};

const mapType = (value: PlancherHaut): TypePlancherHaut | null => {
	switch (value.donnee_entree.enum_type_plancher_haut_id) {
		case "1":
		case "15":
			return null;
		case "2":
			return TypePlancherHaut.plafond_avec_ou_sans_remplissage;
		case "3":
			return TypePlancherHaut.plafond_entre_solives_metalliques;
		case "4":
			return TypePlancherHaut.plafond_entre_solives_bois;
		case "5":
			return TypePlancherHaut.plafond_bois_sur_solives_metalliques;
		case "6":
			return TypePlancherHaut.plafond_bois_sous_solives_metalliques;
		case "7":
			return TypePlancherHaut.bardeaux_et_remplissage;
		case "8":
			return TypePlancherHaut.dalle_beton;
		case "9":
			return TypePlancherHaut.plafond_bois_sur_solives_bois;
		case "10":
			return TypePlancherHaut.plafond_bois_sous_solives_bois;
		case "11":
			return TypePlancherHaut.plafond_lourd;
		case "12":
			return TypePlancherHaut.combles_amenages_sous_rampant;
		case "13":
			return TypePlancherHaut.toiture_chaume;
		case "14":
			return TypePlancherHaut.plafond_patre;
		case "16":
			return TypePlancherHaut.bac_acier;
	}
};
