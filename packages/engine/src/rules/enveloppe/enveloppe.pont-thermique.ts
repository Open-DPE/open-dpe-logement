import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { Methode } from "@open-dpe-logement/schemas/diagnostic";
import tables from "../../tables/index.js";

import { Materiau } from "@open-dpe-logement/schemas/enveloppe/mur";
import { isBriqueVerre } from "@open-dpe-logement/schemas/enveloppe/baie";
import { TypeLocalNonChauffe } from "@open-dpe-logement/schemas/enveloppe/local-non-chauffe";

import {
	type Paroi,
	Mitoyennete,
	TypeIsolation,
} from "@open-dpe-logement/schemas/enveloppe/paroi";

import {
	type PontThermique,
	type PontThermiquePlancherBasMur,
	type PontThermiquePlancherHautMur,
	type PontThermiqueBaieMur,
	type PontThermiquePorteMur,
	type PontThermiqueAutre,
	TypePontThermique,
	isPontThermiqueBaieMur,
	isPontThermiquePorteMur,
	isPontThermiqueRefendMur,
	isPontThermiqueAutre,
	isPontThermiquePlancherHautMur,
	isPontThermiquePlancherBasMur,
} from "@open-dpe-logement/schemas/enveloppe/pont-thermique";

export type Scope<T extends PontThermique = PontThermique> = T;

const pt = defineRule({
	titre: "Déperditions thermiques du pont thermique",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (evalue("enveloppe . pont thermique . negligeable", scope)) return 0;
		const l = evalue("enveloppe . pont thermique . lpt", scope);
		const k = evalue("enveloppe . pont thermique . kpt", scope);
		const c = evalue("enveloppe . pont thermique . c", scope);
		return k * l * c;
	},
});

const negligeable = defineRule({
	titre: "Pont thermique négligeable",
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/62" },
	],
	formule: ({ evalue }: Context, scope: Scope): boolean => {
		const circulationNegligeable = (paroi: Paroi): boolean => {
			switch (paroi.position.local_non_chauffe?.type) {
				case TypeLocalNonChauffe.circulation_avec_bouche_ou_gaine_desenfumage_ouverte:
				case TypeLocalNonChauffe.circulation_avec_ouverture_exterieure:
				case TypeLocalNonChauffe.circulation_sans_ouverture_exterieure:
				case TypeLocalNonChauffe.hall_entree_avec_fermeture_automatique:
				case TypeLocalNonChauffe.hall_entree_sans_fermeture_automatique:
				case TypeLocalNonChauffe.garage_collectif:
					return true;
			}
			return false;
		};

		switch (scope.type) {
			case TypePontThermique.refend_mur:
			case TypePontThermique.plancher_intermediaire_mur:
				return circulationNegligeable(scope.mur);

			case TypePontThermique.plancher_bas_mur:
			case TypePontThermique.plancher_haut_mur:
			case TypePontThermique.porte_mur:
				return (
					circulationNegligeable(scope.mur) ||
					circulationNegligeable(scope.paroi)
				);

			case TypePontThermique.baie_mur: {
				return (
					circulationNegligeable(scope.mur) ||
					circulationNegligeable(scope.paroi) ||
					isBriqueVerre(scope.paroi)
				);
			}
			default:
				return false;
		}
	},
});

const c = defineRule({
	titre: "Coefficient de prise en compte des ponts thermiques partiels",
	source: { texte: "3CL-DPE 2021", sections: ["§3.4.2", "§3.4.4"] },
	formule: (ctx: Context, scope: Scope): number => {
		switch (scope.type) {
			case TypePontThermique.plancher_intermediaire_mur:
			case TypePontThermique.refend_mur:
			case TypePontThermique.autre:
				return scope.pont_thermique_partiel ? 0.5 : 1;
			default:
				return 1;
		}
	},
});

const kpt = defineRule({
	titre: "Valeur du pont thermique",
	unite: "W/(m·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.4"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/63" },
	],
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (scope.kpt) return scope.kpt;
		if (isPontThermiqueAutre(scope)) return scope.kpt;

		const type_liaison = scope.type;
		const isolation_mur = evalue(
			"enveloppe . pont thermique . isolation mur",
			scope,
		);
		switch (type_liaison) {
			case TypePontThermique.plancher_bas_mur:
				return tables["enveloppe . kpt"].get({
					type_liaison,
					isolation_mur,
					isolation_plancher: evalue(
						"enveloppe . pont thermique . isolation plancher bas",
						scope,
					),
				});
			case TypePontThermique.plancher_haut_mur:
				return tables["enveloppe . kpt"].get({
					type_liaison,
					isolation_mur,
					isolation_plancher: evalue(
						"enveloppe . pont thermique . isolation plancher haut",
						scope,
					),
				});
			case TypePontThermique.refend_mur:
			case TypePontThermique.plancher_intermediaire_mur:
				return tables["enveloppe . kpt"].get({ type_liaison, isolation_mur });

			case TypePontThermique.baie_mur:
			case TypePontThermique.porte_mur:
				return tables["enveloppe . kpt"].get({
					type_liaison,
					isolation_mur,
					type_pose: scope.paroi.position.type_pose,
					largeur_dormant: evalue(
						"enveloppe . pont thermique . largeur dormant",
						scope,
					),
					retour_isolant: evalue(
						"enveloppe . pont thermique . retour isolant",
						scope,
					),
				});
		}
	},
});

const lpt = defineRule({
	titre: "Longueur du pont thermique",
	unite: "m",
	source: { texte: "3CL-DPE 2021", sections: ["§3.4"] },
	formule: ({ evalue, situation }: Context, scope: Scope): number => {
		if (!isPontThermiqueRefendMur(scope)) return scope.longueur;

		switch (evalue("diagnostic . methode")) {
			case Methode.maison:
			case Methode.appartement:
				return scope.longueur;
			case Methode.immeuble: {
				const hsp = evalue("diagnostic . hsp");
				const nblgt = situation.batiment.logements;
				const niv = situation.batiment.niveaux;
				const ldefaut = 2 * hsp * (nblgt - niv);
				const somme = situation.enveloppe.ponts_thermiques
					.filter((item) => isPontThermiqueRefendMur(item))
					.reduce((acc, item) => acc + item.longueur, 0);

				return scope.longueur * (ldefaut / somme);
			}
		}
	},
});

type Isolation = TypeIsolation | false;

const isolation_mur = defineRule({
	titre: "Type d'isolation du mur",
	source: { texte: "3CL-DPE 2021", sections: ["§3.4"] },

	condition: (
		ctx: Context,
		scope: PontThermique,
	): scope is Exclude<PontThermique, PontThermiqueAutre> =>
		!isPontThermiqueAutre(scope),

	formule: (
		{ applicable, evalue }: Context,
		{ mur }: Exclude<PontThermique, PontThermiqueAutre>,
	): Isolation => {
		const itr = mur.composants.some((composant) => {
			switch (composant.materiau) {
				case Materiau.ossature_bois_avec_remplissage_isolant:
				case Materiau.ossature_bois_avec_remplissage_tout_venant:
				case Materiau.ossature_bois_sans_remplissage:
					return true;
				default:
					return false;
			}
		})
			? TypeIsolation.itr
			: false;

		if (false === mur.isolation.etat) return itr;

		if (mur.isolation.etat) {
			if (null === mur.isolation.type)
				return itr ? TypeIsolation.itr_iti : TypeIsolation.iti;

			switch (mur.isolation.type) {
				case TypeIsolation.iti:
					return itr ? TypeIsolation.itr_iti : mur.isolation.type;
				case TypeIsolation.ite:
					return itr ? TypeIsolation.itr_ite : mur.isolation.type;
				case TypeIsolation.iti_ite:
					return itr ? TypeIsolation.itr_iti_ite : mur.isolation.type;
				default:
					return mur.isolation.type;
			}
		}

		if (evalue("enveloppe . mur . annee construction", mur) < 1975) return itr;

		return itr ? TypeIsolation.itr_iti : TypeIsolation.iti;
	},
});

const isolation_ph = defineRule({
	titre: "Isolation du plancher haut",
	source: { texte: "3CL-DPE 2021", sections: ["§3.4"] },

	condition: (
		ctx: Context,
		scope: PontThermique,
	): scope is PontThermiquePlancherHautMur =>
		isPontThermiquePlancherHautMur(scope),

	formule: (
		{ evalue }: Context,
		{ paroi }: PontThermiquePlancherHautMur,
	): Isolation => {
		if (false === paroi.isolation.etat) return false;
		if (paroi.isolation.etat) return paroi.isolation.type ?? TypeIsolation.ite;

		return evalue("enveloppe . plancher haut . annee construction", paroi) >=
			1975
			? TypeIsolation.ite
			: false;
	},
});

const isolation_pb = defineRule({
	titre: "Isolation du plancher bas",
	source: { texte: "3CL-DPE 2021", sections: ["§3.4"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/61" },
	],

	condition: (
		ctx: Context,
		scope: PontThermique,
	): scope is PontThermiquePlancherBasMur =>
		isPontThermiquePlancherBasMur(scope),

	formule: (
		{ evalue }: Context,
		{ paroi }: Scope<PontThermiquePlancherBasMur>,
	): Isolation => {
		if (false === paroi.isolation.etat) return false;
		if (paroi.isolation.etat) return paroi.isolation.type ?? TypeIsolation.ite;

		switch (paroi.position.mitoyennete) {
			case Mitoyennete.terre_plein:
				return evalue("enveloppe . plancher bas . annee construction", paroi) >=
					2001
					? TypeIsolation.ite
					: false;
			default:
				return evalue("enveloppe . plancher bas . annee construction", paroi) >=
					1975
					? TypeIsolation.ite
					: false;
		}
	},
});

const largeur_dormant = defineRule({
	titre: "Largeur du dormant",
	unite: "cm",
	source: { texte: "3CL-DPE 2021", sections: ["§3.4.5"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],

	condition: (
		ctx: Context,
		scope: PontThermique,
	): scope is PontThermiqueBaieMur | PontThermiquePorteMur =>
		isPontThermiqueBaieMur(scope) || isPontThermiquePorteMur(scope),

	formule: (
		{ evalue }: Context,
		scope: Scope<PontThermiqueBaieMur | PontThermiquePorteMur>,
	): 5 | 10 => {
		const fn = (val: number | null): 5 | 10 => (val && val > 7.5 ? 10 : 5);

		if (isPontThermiquePorteMur(scope)) {
			return fn(scope.paroi.menuiserie.largeur_dormant);
		}

		const { paroi } = scope;
		const lp = fn(
			"menuiserie" in paroi ? paroi.menuiserie.largeur_dormant : null,
		);

		const double_fenetre = evalue("enveloppe . baie . double fenetre", paroi);

		if (double_fenetre) {
			const lp_double_fenetre = fn(
				"menuiserie" in double_fenetre
					? double_fenetre.menuiserie.largeur_dormant
					: null,
			);
			return lp_double_fenetre > lp ? lp_double_fenetre : lp;
		}
		return lp;
	},
});

const retour_isolant = defineRule({
	titre: "Présence d'un retour d'isolant",
	source: { texte: "3CL-DPE 2021", sections: ["§3.4.5"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],

	condition: (
		ctx: Context,
		scope: PontThermique,
	): scope is PontThermiqueBaieMur | PontThermiquePorteMur =>
		isPontThermiqueBaieMur(scope) || isPontThermiquePorteMur(scope),

	formule: (
		ctx: Context,
		{ paroi }: Scope<PontThermiqueBaieMur | PontThermiquePorteMur>,
	): boolean =>
		"menuiserie" in paroi && paroi.menuiserie.retour_isolation
			? paroi.menuiserie.retour_isolation
			: false,
});

export default {
	"enveloppe . pont thermique . pt": pt,
	"enveloppe . pont thermique . c": c,
	"enveloppe . pont thermique . kpt": kpt,
	"enveloppe . pont thermique . lpt": lpt,
	"enveloppe . pont thermique . negligeable": negligeable,
	"enveloppe . pont thermique . isolation mur": isolation_mur,
	"enveloppe . pont thermique . isolation plancher haut": isolation_ph,
	"enveloppe . pont thermique . isolation plancher bas": isolation_pb,
	"enveloppe . pont thermique . largeur dormant": largeur_dormant,
	"enveloppe . pont thermique . retour isolant": retour_isolant,
};
