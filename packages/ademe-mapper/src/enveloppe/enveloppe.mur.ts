import type { Context, Mur } from "../context.js";
import {
	mapPositionParoi,
	mapInertieParoi,
	mapIsolationParoi,
	mapReferenceParoi,
} from "./enveloppe.paroi.js";

import { TypeParoi } from "@open-dpe-logement/schemas/enveloppe/paroi";
import {
	type MurDto,
	Doublage,
	Materiau,
} from "@open-dpe-logement/schemas/enveloppe/mur";

type Input = { value: Mur; ctx: Context };
const kind = TypeParoi.mur;

export const mapMur = ({ value, ctx }: Input): MurDto => ({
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
	inertie: mapInertieParoi(value),
	annee_construction: mapAnneeConstruction({ value, ctx }),
	annee_renovation: null,
	position: {
		...mapPositionParoi({ value, ctx, kind }),
		surface: value.donnee_entree.surface_paroi_opaque,
	},
	isolation: mapIsolationParoi({ value, ctx, kind }),
});

const mapComposants = ({ value, ctx }: Input): MurDto["composants"] => {
	const materiau = mapMateriau(value);
	return materiau
		? [
				{
					materiau,
					epaisseur: value.donnee_entree.epaisseur_structure || null,
					materiau_ancien:
						"enduit_isolant_paroi_ancienne" in value.donnee_entree &&
						null != value.donnee_entree.enduit_isolant_paroi_ancienne
							? value.donnee_entree.enduit_isolant_paroi_ancienne
							: ctx.data.logement.meteo.batiment_materiaux_anciens,
					u0: null,
				},
			]
		: [];
};

/**
 * Année de construction du mur, lorsque la période portée par son matériau est
 * postérieure à la construction du bâtiment (extension). `null` sinon : année
 * de construction du bâtiment.
 *
 * Une isolation déclarée antérieure au matériau contredit cette période : elle
 * n'est alors pas retenue.
 */
const mapAnneeConstruction = ({ value, ctx }: Input): number | null => {
	const annee = mapAnneeMateriau(value);
	if (!annee || annee <= ctx.annee_construction) return null;

	const isolation = mapIsolationParoi({ value, ctx, kind });
	return isolation.etat &&
		isolation.annee_installation &&
		isolation.annee_installation < annee
		? null
		: annee;
};

/** Début de la période portée par le matériau. */
const mapAnneeMateriau = (value: Mur): number | null => {
	switch (value.donnee_entree.enum_materiaux_structure_mur_id) {
		case "17":
			return 2013;
		case "18":
			return 2006;
		case "24":
			return 2001;
		default:
			return null;
	}
};

const mapMateriau = (value: Mur): Materiau | null => {
	switch (value.donnee_entree.enum_materiaux_structure_mur_id) {
		case "2":
			return Materiau.pierre_moellons;
		case "3":
			return Materiau.pierre_moellons_avec_remplissage;
		case "4":
			return Materiau.pise_ou_beton_terre;
		case "5":
			return Materiau.pan_bois_sans_remplissage;
		case "6":
			return Materiau.pan_bois_avec_remplissage;
		case "7":
			return Materiau.bois_rondin;
		case "8":
			return Materiau.brique_pleine_simple;
		case "9":
			return Materiau.brique_pleine_double_avec_lame_air;
		case "10":
			return Materiau.brique_creuse;
		case "11":
			return Materiau.bloc_beton_plein;
		case "12":
			return Materiau.bloc_beton_creux;
		case "13":
			return Materiau.beton_banche;
		case "14":
			return Materiau.beton_machefer;
		case "15":
			return Materiau.brique_terre_cuite_alveolaire;
		case "16":
		case "17":
			return Materiau.beton_cellulaire;
		case "18":
		case "24":
		case "26":
			return Materiau.ossature_bois_avec_remplissage_isolant;
		case "19":
			return Materiau.sandwich_beton_isolant_beton_sans_isolation_rapportee;
		case "20":
			return Materiau.cloison_platre;
		case "25":
			return Materiau.ossature_bois_sans_remplissage;
		case "27":
			return Materiau.ossature_bois_avec_remplissage_tout_venant;
		default:
			return null;
	}
};

const mapDoublage = (value: Mur): Doublage | null => {
	switch (value.donnee_entree.enum_type_doublage_id) {
		case "2":
			return Doublage.sans_doublage;
		case "3":
			return Doublage.lame_air_inferieur_15mm;
		case "4":
			return Doublage.lame_air_superieur_15mm;
		case "5":
			return Doublage.materiaux_connu;
		default:
			return null;
	}
};
