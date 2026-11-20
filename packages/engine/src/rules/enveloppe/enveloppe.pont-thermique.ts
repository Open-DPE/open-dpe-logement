import * as s from "@open-dpe-logement/schemas/enveloppe";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { Methode } from "@open-dpe-logement/schemas/diagnostic";
import tables from "../../tables/index.js";
import { NonApplicable } from "../../types.js";

export type Scope<T extends PontThermique = PontThermique> = T;

type PontThermique = s.pontThermique.PontThermique;
type PontThermiquePlancherBasMur = s.pontThermique.PontThermiquePlancherBasMur;
type PontThermiquePlancherHautMur =
	s.pontThermique.PontThermiquePlancherHautMur;
type PontThermiqueBaieMur = s.pontThermique.PontThermiqueBaieMur;
type PontThermiquePorteMur = s.pontThermique.PontThermiquePorteMur;

type Paroi =
	| s.mur.Mur
	| s.plancherBas.PlancherBas
	| s.plancherHaut.PlancherHaut
	| s.baie.Baie
	| s.porte.Porte;

const typesLnc = s.localNonChauffe.TypeLocalNonChauffe;

const pont_thermique = defineRule({
	titre: "Données calculées du pont thermique",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		pt: number;
		c: number;
		kpt: number;
		lpt: number;
		negligeable: boolean;
		isolation_mur: Isolation;
		isolation_plancher_haut: Isolation | NonApplicable;
		isolation_plancher_bas: Isolation | NonApplicable;
		largeur_dormant: 5 | 10 | NonApplicable;
		retour_isolant: boolean | NonApplicable;
	} => ({
		pt: get("enveloppe . pont thermique . pt", scope),
		c: get("enveloppe . pont thermique . c", scope),
		kpt: get("enveloppe . pont thermique . kpt", scope),
		lpt: get("enveloppe . pont thermique . lpt", scope),
		negligeable: get("enveloppe . pont thermique . negligeable", scope),
		isolation_mur: get("enveloppe . pont thermique . isolation mur", scope),
		isolation_plancher_haut: s.pontThermique.isPontThermiquePlancherHautMur(
			scope,
		)
			? get("enveloppe . pont thermique . isolation plancher haut", scope)
			: NonApplicable,
		isolation_plancher_bas: s.pontThermique.isPontThermiquePlancherBasMur(scope)
			? get("enveloppe . pont thermique . isolation plancher bas", scope)
			: NonApplicable,
		largeur_dormant:
			s.pontThermique.isPontThermiqueBaieMur(scope) ||
			s.pontThermique.isPontThermiquePorteMur(scope)
				? get("enveloppe . pont thermique . largeur dormant", scope)
				: NonApplicable,
		retour_isolant:
			s.pontThermique.isPontThermiqueBaieMur(scope) ||
			s.pontThermique.isPontThermiquePorteMur(scope)
				? get("enveloppe . pont thermique . retour isolant", scope)
				: NonApplicable,
	}),
});

const pt = defineRule({
	titre: "Déperditions thermiques du pont thermique",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		if (get("enveloppe . pont thermique . negligeable", scope)) return 0;
		const l = get("enveloppe . pont thermique . lpt", scope);
		const k = get("enveloppe . pont thermique . kpt", scope);
		const c = get("enveloppe . pont thermique . c", scope);
		return k * l * c;
	},
});

const negligeable = defineRule({
	titre: "Pont thermique négligeable",
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/62" },
	],
	evaluate: ({ get }: Context, scope: Scope): boolean => {
		const circulationNegligeable = (paroi: Paroi): boolean => {
			switch (paroi.position.local_non_chauffe?.type) {
				case typesLnc.circulation_avec_bouche_ou_gaine_desenfumage_ouverte:
				case typesLnc.circulation_avec_ouverture_exterieure:
				case typesLnc.circulation_sans_ouverture_exterieure:
					return true;
			}
			return false;
		};

		switch (scope.type) {
			case s.pontThermique.TypePontThermique.refend_mur:
			case s.pontThermique.TypePontThermique.plancher_intermediaire_mur:
				return circulationNegligeable(scope.mur);

			case s.pontThermique.TypePontThermique.plancher_bas_mur:
			case s.pontThermique.TypePontThermique.plancher_haut_mur:
			case s.pontThermique.TypePontThermique.porte_mur:
				return (
					circulationNegligeable(scope.mur) ||
					circulationNegligeable(scope.paroi)
				);

			case s.pontThermique.TypePontThermique.baie_mur: {
				return (
					circulationNegligeable(scope.mur) ||
					circulationNegligeable(scope.paroi) ||
					s.baie.isBriqueVerre(scope.paroi)
				);
			}
		}
	},
});

const c = defineRule({
	titre: "Coefficient de prise en compte des ponts thermiques partiels",
	source: { texte: "3CL-DPE 2021", sections: ["§3.4.2", "§3.4.4"] },
	evaluate: (ctx: Context, scope: Scope): number => {
		switch (scope.type) {
			case s.pontThermique.TypePontThermique.plancher_intermediaire_mur:
			case s.pontThermique.TypePontThermique.refend_mur:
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
	evaluate: ({ get }: Context, scope: Scope): number => {
		if (scope.kpt) return scope.kpt;

		const type_liaison = scope.type;
		const isolation_mur = get(
			"enveloppe . pont thermique . isolation mur",
			scope,
		);
		switch (type_liaison) {
			case s.pontThermique.TypePontThermique.plancher_bas_mur:
				return tables["enveloppe . kpt"].get({
					type_liaison,
					isolation_mur,
					isolation_plancher: get(
						"enveloppe . pont thermique . isolation plancher bas",
						scope,
					),
				});
			case s.pontThermique.TypePontThermique.plancher_haut_mur:
				return tables["enveloppe . kpt"].get({
					type_liaison,
					isolation_mur,
					isolation_plancher: get(
						"enveloppe . pont thermique . isolation plancher haut",
						scope,
					),
				});
			case s.pontThermique.TypePontThermique.refend_mur:
			case s.pontThermique.TypePontThermique.plancher_intermediaire_mur:
				return tables["enveloppe . kpt"].get({ type_liaison, isolation_mur });

			case s.pontThermique.TypePontThermique.baie_mur:
			case s.pontThermique.TypePontThermique.porte_mur:
				return tables["enveloppe . kpt"].get({
					type_liaison,
					isolation_mur,
					type_pose: scope.paroi.position.type_pose,
					largeur_dormant: get(
						"enveloppe . pont thermique . largeur dormant",
						scope,
					),
					retour_isolant: get(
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
	evaluate: ({ get, situation }: Context, scope: Scope): number => {
		if (!s.pontThermique.isPontThermiqueRefendMur(scope)) return scope.longueur;

		switch (get("diagnostic . methode")) {
			case Methode.maison:
			case Methode.appartement:
				return scope.longueur;
			case Methode.immeuble: {
				const hsp = get("diagnostic . hsp");
				const nblgt = situation.batiment.logements;
				const niv = situation.batiment.niveaux;
				const ldefaut = 2 * hsp * (nblgt - niv);
				const somme = situation.enveloppe.ponts_thermiques
					.filter((item) => s.pontThermique.isPontThermiqueRefendMur(item))
					.reduce((acc, item) => acc + item.longueur, 0);

				return scope.longueur * (ldefaut / somme);
			}
		}
	},
});

type Isolation = s.paroi.TypeIsolation | false;

const isolation_mur = defineRule({
	titre: "Type d'isolation du mur",
	source: { texte: "3CL-DPE 2021", sections: ["§3.4"] },
	evaluate: ({ get }: Context, { mur }: PontThermique): Isolation => {
		const itr = mur.composants.some((composant) => {
			switch (composant.materiau) {
				case s.mur.Materiau.ossature_bois_avec_remplissage_isolant:
				case s.mur.Materiau.ossature_bois_avec_remplissage_tout_venant:
				case s.mur.Materiau.ossature_bois_sans_remplissage:
					return true;
				default:
					return false;
			}
		})
			? s.paroi.TypeIsolation.itr
			: false;

		if (false === mur.isolation.etat) return itr;

		if (mur.isolation.etat) {
			if (null === mur.isolation.type)
				return itr ? s.paroi.TypeIsolation.itr_iti : s.paroi.TypeIsolation.iti;

			switch (mur.isolation.type) {
				case s.paroi.TypeIsolation.iti:
					return itr ? s.paroi.TypeIsolation.itr_iti : mur.isolation.type;
				case s.paroi.TypeIsolation.ite:
					return itr ? s.paroi.TypeIsolation.itr_ite : mur.isolation.type;
				case s.paroi.TypeIsolation.iti_ite:
					return itr ? s.paroi.TypeIsolation.itr_iti_ite : mur.isolation.type;
				default:
					return mur.isolation.type;
			}
		}

		if (get("enveloppe . mur . annee construction", mur) < 1975) return itr;

		return itr ? s.paroi.TypeIsolation.itr_iti : s.paroi.TypeIsolation.iti;
	},
});

const isolation_ph = defineRule({
	titre: "Isolation du plancher haut",
	source: { texte: "3CL-DPE 2021", sections: ["§3.4"] },
	evaluate: (
		{ get }: Context,
		{ paroi }: PontThermiquePlancherHautMur,
	): Isolation => {
		if (false === paroi.isolation.etat) return false;
		if (paroi.isolation.etat)
			return paroi.isolation.type ?? s.paroi.TypeIsolation.ite;

		return get("enveloppe . plancher haut . annee construction", paroi) >= 1975
			? s.paroi.TypeIsolation.ite
			: false;
	},
});

const isolation_pb = defineRule({
	titre: "Isolation du plancher bas",
	source: { texte: "3CL-DPE 2021", sections: ["§3.4"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/61" },
	],
	evaluate: (
		{ get }: Context,
		{ paroi }: Scope<PontThermiquePlancherBasMur>,
	): Isolation => {
		if (false === paroi.isolation.etat) return false;
		if (paroi.isolation.etat)
			return paroi.isolation.type ?? s.paroi.TypeIsolation.ite;

		switch (paroi.position.mitoyennete) {
			case s.paroi.Mitoyennete.terre_plein:
				return get("enveloppe . plancher bas . annee construction", paroi) >=
					2001
					? s.paroi.TypeIsolation.ite
					: false;
			default:
				return get("enveloppe . plancher bas . annee construction", paroi) >=
					1975
					? s.paroi.TypeIsolation.ite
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
	evaluate: (
		{ get }: Context,
		scope: Scope<PontThermiqueBaieMur | PontThermiquePorteMur>,
	): 5 | 10 => {
		const fn = (val: number | null): 5 | 10 => (val && val > 7.5 ? 10 : 5);

		if (s.pontThermique.isPontThermiquePorteMur(scope)) {
			return fn(scope.paroi.menuiserie.largeur_dormant);
		}

		const { paroi } = scope;
		const lp = fn(
			"menuiserie" in paroi ? paroi.menuiserie.largeur_dormant : null,
		);

		const double_fenetre = get("enveloppe . baie . double fenetre", paroi);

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
	evaluate: (
		ctx: Context,
		{ paroi }: Scope<PontThermiqueBaieMur | PontThermiquePorteMur>,
	): boolean =>
		"menuiserie" in paroi && paroi.menuiserie.retour_isolation
			? paroi.menuiserie.retour_isolation
			: false,
});

export default {
	"enveloppe . pont thermique": pont_thermique,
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
