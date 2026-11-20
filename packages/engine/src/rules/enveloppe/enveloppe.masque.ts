import * as s from "@open-dpe-logement/schemas";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";

import { Orientation } from "@open-dpe-logement/schemas/enveloppe/paroi";

import {
	type MasqueProche,
	type MasqueLointainHomogene,
	type MasqueLointainNonHomogene,
	TypeMasque,
	SecteurOrientation,
} from "@open-dpe-logement/schemas/enveloppe/masque";
import { NonApplicable } from "../../types.js";

export type Scope<T extends s.enveloppe.masque.Masque> = T & {
	baie: s.enveloppe.baie.Baie;
};

const masque = defineRule({
	titre: "Données calculées du masque",
	evaluate: (
		{ get }: Context,
		scope: Scope<s.enveloppe.masque.Masque>,
	): {
		fe1: number | NonApplicable;
		fe2: number | NonApplicable;
		omb: number | NonApplicable;
	} => ({
		fe1: s.enveloppe.masque.isMasqueProche(scope)
			? get("enveloppe . masque . fe1", scope)
			: NonApplicable,
		fe2: s.enveloppe.masque.isMasqueLointainHomogene(scope)
			? get("enveloppe . masque . fe2", scope)
			: NonApplicable,
		omb: s.enveloppe.masque.isMasqueLointainNonHomogene(scope)
			? get("enveloppe . masque . omb", scope)
			: NonApplicable,
	}),
});

const fe1 = defineRule({
	titre: "Facteur d'ensoleillement du masque proche",
	source: { texte: "3CL-DPE 2021", sections: ["§6.2.2.1"] },
	evaluate: (ctx: Context, scope: Scope<MasqueProche>): number => {
		if (scope.baie.position.orientation === Orientation.horizontale) return 1;

		switch (scope.type) {
			case TypeMasque.fond_balcon:
			case TypeMasque.fond_et_flanc_loggias: {
				switch (scope.baie.position.orientation) {
					case Orientation.nord:
						if (scope.profondeur < 1) return 0.4;
						if (scope.profondeur < 2) return 0.3;
						if (scope.profondeur < 3) return 0.2;
						return 0.1;
					case Orientation.sud:
						if (scope.profondeur < 1) return 0.5;
						if (scope.profondeur < 2) return 0.4;
						if (scope.profondeur < 3) return 0.3;
						return 0.2;
					case Orientation.est:
					case Orientation.ouest:
						if (scope.profondeur < 1) return 0.45;
						if (scope.profondeur < 2) return 0.35;
						if (scope.profondeur < 3) return 0.25;
						return 0.15;
				}
			}
			case TypeMasque.balcon_ou_auvent: {
				if (scope.profondeur < 1) return 0.8;
				if (scope.profondeur < 2) return 0.6;
				if (scope.profondeur < 3) return 0.5;
				return 0.4;
			}
			case TypeMasque.paroi_laterale_sans_obstacle_au_sud:
				return 0.7;
			case TypeMasque.paroi_laterale_avec_obstacle_au_sud:
				return 0.5;
		}
	},
});

const fe2 = defineRule({
	titre: "Facteur d'ensoleillement du masque lointain homogène",
	source: { texte: "3CL-DPE 2021", sections: ["§6.2.2.2.1"] },
	evaluate: (
		ctx: Context,
		{ baie, hauteur }: Scope<MasqueLointainHomogene>,
	): number => {
		switch (baie.position.orientation) {
			case Orientation.nord:
				if (hauteur < 15) return 1;
				if (hauteur < 30) return 0.82;
				if (hauteur < 60) return 0.5;
				return 0.3;
			case Orientation.sud:
				if (hauteur < 15) return 1;
				if (hauteur < 30) return 0.8;
				if (hauteur < 60) return 0.3;
				return 0.1;
			case Orientation.est:
			case Orientation.ouest:
				if (hauteur < 15) return 1;
				if (hauteur < 30) return 0.77;
				if (hauteur < 60) return 0.4;
				return 0.2;
			default:
				return 1;
		}
	},
});

const omb = defineRule({
	titre: "Ombrage du masque lointain non homogène",
	unite: "%",
	source: { texte: "3CL-DPE 2021", sections: ["§6.2.2.2.2"] },
	evaluate: (
		ctx: Context,
		{ hauteur, secteur, baie }: Scope<MasqueLointainNonHomogene>,
	): number => {
		switch (baie.position.orientation) {
			case Orientation.nord:
			case Orientation.sud:
				switch (secteur) {
					case SecteurOrientation.lateral:
					case SecteurOrientation.lateral_sud:
						if (hauteur < 15) return 0;
						if (hauteur < 30) return 4;
						if (hauteur < 60) return 13;
						return 15;
					case SecteurOrientation.central:
					case SecteurOrientation.central_sud:
						if (hauteur < 15) return 0;
						if (hauteur < 30) return 14;
						if (hauteur < 60) return 35;
						return 40;
				}
			case Orientation.est:
			case Orientation.ouest:
				switch (secteur) {
					case SecteurOrientation.lateral_sud:
						if (hauteur < 15) return 0;
						if (hauteur < 30) return 14;
						if (hauteur < 60) return 27;
						return 30;
					case SecteurOrientation.central_sud:
						if (hauteur < 15) return 0;
						if (hauteur < 30) return 17;
						if (hauteur < 60) return 40;
						return 45;
					case SecteurOrientation.lateral:
					case SecteurOrientation.central:
						if (hauteur < 15) return 0;
						if (hauteur < 30) return 5;
						if (hauteur < 60) return 17;
						return 25;
				}
			default:
				return 0;
		}
	},
});

export default {
	"enveloppe . masque": masque,
	"enveloppe . masque . fe1": fe1,
	"enveloppe . masque . fe2": fe2,
	"enveloppe . masque . omb": omb,
};
