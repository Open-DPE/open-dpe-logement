import { enveloppe } from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";

const umur0 = defineTable({
	titre: "Coefficient de transmission thermique du mur non isolé",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "3.2.1.2 Calcul des Umur0",
	},
	note: "Valeur lue si l'épaisseur relève d'une case « ≤ » / « ≥ » ou si le matériau n'a qu'une valeur ; grille sinon.",
	get: (q: Query): Grille | number => {
		const grille = read(q);
		if (typeof grille === "number") return grille;

		const min = grille.find(({ borne }) => borne === "≤");
		if (min && q.epaisseur <= min.epaisseur) return min.umur0;

		const max = grille.find(({ borne }) => borne === "≥");
		if (max && q.epaisseur >= max.epaisseur) return max.umur0;

		return grille;
	},
});

type Query = {
	epaisseur: number;
	materiau: Exclude<
		enveloppe.mur.Materiau,
		| typeof enveloppe.mur.Materiau.cloison_platre
		| typeof enveloppe.mur.Materiau.autres
	>;
	annee_construction: number;
};

const read = (q: Query): Grille | number => {
	const { materiau, annee_construction } = q;
	switch (materiau) {
		case enveloppe.mur.Materiau.pierre_moellons:
			return TABLE[
				"Murs en pierre de taille et moellons constitués d'un seul matériau / inconnu"
			];
		case enveloppe.mur.Materiau.pierre_moellons_avec_remplissage:
			return TABLE[
				"Murs en pierre de taille et moellons avec remplissage tout venant"
			];
		case enveloppe.mur.Materiau.pise_ou_beton_terre:
			return TABLE["Murs en pisé ou béton de terre stabilisé"];
		case enveloppe.mur.Materiau.pan_bois_avec_remplissage:
			return TABLE["Murs en pans de bois avec remplissage tout venant"];
		case enveloppe.mur.Materiau.pan_bois_sans_remplissage:
			return TABLE["Murs en pans de bois sans remplissage tout venant"];
		case enveloppe.mur.Materiau.bois_rondin:
			return TABLE["Murs bois (rondins)"];
		case enveloppe.mur.Materiau.brique_pleine_simple:
			return TABLE["Murs en briques pleines simples"];
		case enveloppe.mur.Materiau.brique_pleine_double_avec_lame_air:
			return TABLE["Murs en briques pleines doubles avec lame d'air"];
		case enveloppe.mur.Materiau.brique_creuse:
			return TABLE["Murs en briques creuses"];
		case enveloppe.mur.Materiau.bloc_beton_plein:
			return TABLE["Murs en blocs de béton pleins"];
		case enveloppe.mur.Materiau.bloc_beton_creux:
			return TABLE["Murs en blocs de béton creux"];
		case enveloppe.mur.Materiau.beton_banche:
			return TABLE["Murs en béton banché"];
		case enveloppe.mur.Materiau.beton_machefer:
			return TABLE["Murs en béton de mâchefer"];
		case enveloppe.mur.Materiau.brique_terre_cuite_alveolaire:
			return TABLE["Brique terre cuite alvéolaire"];
		case enveloppe.mur.Materiau.beton_cellulaire:
			return annee_construction < 2013
				? TABLE["Mur en béton cellulaire < 2013"]
				: TABLE["Mur en béton cellulaire >= 2013"];
		case enveloppe.mur.Materiau
			.sandwich_beton_isolant_beton_sans_isolation_rapportee:
			return TABLE[
				"Murs sandwich béton/isolant/béton (sans isolation rapportée)"
			];
		case enveloppe.mur.Materiau.ossature_bois_avec_remplissage_isolant:
			if (annee_construction < 2001)
				return TABLE["Murs en ossature bois avec isolant en remplissage <2001"];
			if (annee_construction <= 2005)
				return TABLE[
					"Murs en ossature bois avec isolant en remplissage 2001-2005"
				];
			return TABLE["Murs en ossature bois avec isolant en remplissage ≥ 2006"];
		case enveloppe.mur.Materiau.ossature_bois_avec_remplissage_tout_venant:
			return TABLE["Murs en ossature bois avec remplissage tout venant"];
		case enveloppe.mur.Materiau.ossature_bois_sans_remplissage:
			return TABLE["Murs en ossature bois sans remplissage"];
	}
};

/**
 * Épaisseur du mur (cm). `borne` : la case vaut « ≤ épaisseur » (première
 * ligne) ou « ≥ épaisseur » (dernière ligne) dans le corpus.
 */
type Grille = {
	epaisseur: number;
	borne?: "≤" | "≥";
	umur0: number;
}[];

const TABLE = {
	"Murs en pierre de taille et moellons constitués d'un seul matériau / inconnu":
		[
			{ epaisseur: 20, borne: "≤", umur0: 3.2 },
			{ epaisseur: 25, umur0: 2.85 },
			{ epaisseur: 30, umur0: 2.65 },
			{ epaisseur: 35, umur0: 2.45 },
			{ epaisseur: 40, umur0: 2.3 },
			{ epaisseur: 45, umur0: 2.15 },
			{ epaisseur: 50, umur0: 2.05 },
			{ epaisseur: 55, umur0: 1.9 },
			{ epaisseur: 60, umur0: 1.8 },
			{ epaisseur: 65, umur0: 1.75 },
			{ epaisseur: 70, umur0: 1.65 },
			{ epaisseur: 75, umur0: 1.55 },
			{ epaisseur: 80, borne: "≥", umur0: 1.5 },
		],
	"Murs en pierre de taille et moellons avec remplissage tout venant": [
		{ epaisseur: 50, umur0: 1.9 },
		{ epaisseur: 55, umur0: 1.75 },
		{ epaisseur: 60, umur0: 1.6 },
		{ epaisseur: 65, umur0: 1.5 },
		{ epaisseur: 70, umur0: 1.45 },
		{ epaisseur: 75, umur0: 1.3 },
		{ epaisseur: 80, borne: "≥", umur0: 1.25 },
	],
	"Murs en pisé ou béton de terre stabilisé": [
		{ epaisseur: 40, borne: "≤", umur0: 1.75 },
		{ epaisseur: 45, umur0: 1.65 },
		{ epaisseur: 50, umur0: 1.55 },
		{ epaisseur: 55, umur0: 1.45 },
		{ epaisseur: 60, umur0: 1.35 },
		{ epaisseur: 65, umur0: 1.25 },
		{ epaisseur: 70, umur0: 1.2 },
		{ epaisseur: 75, umur0: 1.15 },
		{ epaisseur: 80, borne: "≥", umur0: 1.1 },
	],
	"Murs en pans de bois avec remplissage tout venant": 1.7,
	"Murs en pans de bois sans remplissage tout venant": [
		{ epaisseur: 8, borne: "≤", umur0: 3 },
		{ epaisseur: 10, umur0: 2.7 },
		{ epaisseur: 13, umur0: 2.35 },
		{ epaisseur: 18, umur0: 1.98 },
		{ epaisseur: 24, umur0: 1.65 },
		{ epaisseur: 32, borne: "≥", umur0: 1.35 },
	],
	"Murs bois (rondins)": [
		{ epaisseur: 10, borne: "≤", umur0: 1.6 },
		{ epaisseur: 15, umur0: 1.2 },
		{ epaisseur: 20, umur0: 0.95 },
		{ epaisseur: 25, borne: "≥", umur0: 0.8 },
	],
	"Murs en briques pleines simples": [
		{ epaisseur: 9, borne: "≤", umur0: 3.9 },
		{ epaisseur: 12, umur0: 3.45 },
		{ epaisseur: 15, umur0: 3.05 },
		{ epaisseur: 19, umur0: 2.75 },
		{ epaisseur: 23, umur0: 2.5 },
		{ epaisseur: 28, umur0: 2.25 },
		{ epaisseur: 34, umur0: 2 },
		{ epaisseur: 45, umur0: 1.65 },
		{ epaisseur: 55, umur0: 1.45 },
		{ epaisseur: 60, umur0: 1.35 },
		{ epaisseur: 70, borne: "≥", umur0: 1.2 },
	],
	"Murs en briques pleines doubles avec lame d'air": [
		{ epaisseur: 20, borne: "≤", umur0: 2 },
		{ epaisseur: 25, umur0: 1.85 },
		{ epaisseur: 30, umur0: 1.65 },
		{ epaisseur: 35, umur0: 1.55 },
		{ epaisseur: 45, umur0: 1.35 },
		{ epaisseur: 50, umur0: 1.25 },
		{ epaisseur: 60, borne: "≥", umur0: 1.2 },
	],
	"Murs en briques creuses": [
		{ epaisseur: 15, borne: "≤", umur0: 2.15 },
		{ epaisseur: 18, umur0: 2.05 },
		{ epaisseur: 20, umur0: 2 },
		{ epaisseur: 23, umur0: 1.85 },
		{ epaisseur: 25, umur0: 1.7 },
		{ epaisseur: 28, umur0: 1.68 },
		{ epaisseur: 33, umur0: 1.65 },
		{ epaisseur: 38, umur0: 1.55 },
		{ epaisseur: 43, borne: "≥", umur0: 1.4 },
	],
	"Murs en blocs de béton pleins": [
		{ epaisseur: 20, borne: "≤", umur0: 2.9 },
		{ epaisseur: 23, umur0: 2.75 },
		{ epaisseur: 25, umur0: 2.6 },
		{ epaisseur: 28, umur0: 2.5 },
		{ epaisseur: 30, umur0: 2.4 },
		{ epaisseur: 33, umur0: 2.3 },
		{ epaisseur: 35, umur0: 2.2 },
		{ epaisseur: 38, umur0: 2.1 },
		{ epaisseur: 40, borne: "≥", umur0: 2.05 },
	],
	"Murs en blocs de béton creux": [
		{ epaisseur: 20, borne: "≤", umur0: 2.8 },
		{ epaisseur: 23, umur0: 2.65 },
		{ epaisseur: 25, borne: "≥", umur0: 2.3 },
	],
	"Murs en béton banché": [
		{ epaisseur: 20, borne: "≤", umur0: 2.9 },
		{ epaisseur: 22.5, umur0: 2.75 },
		{ epaisseur: 25, umur0: 2.65 },
		{ epaisseur: 28, umur0: 2.5 },
		{ epaisseur: 30, umur0: 2.4 },
		{ epaisseur: 35, umur0: 2.2 },
		{ epaisseur: 40, umur0: 2.05 },
		{ epaisseur: 45, borne: "≥", umur0: 1.9 },
	],
	"Murs en béton de mâchefer": [
		{ epaisseur: 20, borne: "≤", umur0: 2.75 },
		{ epaisseur: 22.5, umur0: 2.5 },
		{ epaisseur: 25, umur0: 2.4 },
		{ epaisseur: 28, umur0: 2.25 },
		{ epaisseur: 30, umur0: 2.15 },
		{ epaisseur: 35, umur0: 1.95 },
		{ epaisseur: 40, borne: "≥", umur0: 1.8 },
	],
	"Brique terre cuite alvéolaire": [
		{ epaisseur: 30, umur0: 0.47 },
		{ epaisseur: 37.5, umur0: 0.4 },
	],
	"Mur en béton cellulaire < 2013": [
		{ epaisseur: 15, umur0: 0.9 },
		{ epaisseur: 17.5, umur0: 0.79 },
		{ epaisseur: 20, umur0: 0.7 },
		{ epaisseur: 22.5, umur0: 0.63 },
		{ epaisseur: 25, umur0: 0.57 },
		{ epaisseur: 27.5, umur0: 0.53 },
		{ epaisseur: 30, umur0: 0.49 },
		{ epaisseur: 32.5, umur0: 0.45 },
		{ epaisseur: 35, umur0: 0.42 },
		{ epaisseur: 37.5, umur0: 0.4 },
	],
	"Mur en béton cellulaire >= 2013": [
		{ epaisseur: 15, umur0: 0.69 },
		{ epaisseur: 17.5, umur0: 0.6 },
		{ epaisseur: 20, umur0: 0.53 },
		{ epaisseur: 22.5, umur0: 0.48 },
		{ epaisseur: 25, umur0: 0.43 },
		{ epaisseur: 27.5, umur0: 0.4 },
		{ epaisseur: 30, umur0: 0.36 },
		{ epaisseur: 32.5, umur0: 0.3 },
		{ epaisseur: 35, umur0: 0.28 },
		{ epaisseur: 37.5, umur0: 0.22 },
	],
	"Murs sandwich béton/isolant/béton (sans isolation rapportée)": [
		{ epaisseur: 15, borne: "≤", umur0: 0.9 },
		{ epaisseur: 20, umur0: 0.48 },
		{ epaisseur: 25, borne: "≥", umur0: 0.45 },
	],
	"Murs en ossature bois avec isolant en remplissage ≥ 2006": [
		{ epaisseur: 10, umur0: 0.45 },
		{ epaisseur: 15, umur0: 0.35 },
		{ epaisseur: 20, umur0: 0.26 },
		{ epaisseur: 25, umur0: 0.21 },
		{ epaisseur: 30, umur0: 0.17 },
		{ epaisseur: 35, umur0: 0.15 },
		{ epaisseur: 40, umur0: 0.13 },
		{ epaisseur: 45, borne: "≥", umur0: 0.11 },
	],
	"Murs en ossature bois avec isolant en remplissage 2001-2005": [
		{ epaisseur: 10, umur0: 0.52 },
		{ epaisseur: 15, umur0: 0.41 },
		{ epaisseur: 20, umur0: 0.3 },
		{ epaisseur: 25, umur0: 0.24 },
		{ epaisseur: 30, umur0: 0.2 },
		{ epaisseur: 35, umur0: 0.17 },
		{ epaisseur: 40, umur0: 0.15 },
		{ epaisseur: 45, borne: "≥", umur0: 0.13 },
	],
	"Murs en ossature bois avec isolant en remplissage <2001": [
		{ epaisseur: 10, umur0: 0.65 },
		{ epaisseur: 15, umur0: 0.45 },
		{ epaisseur: 20, umur0: 0.34 },
		{ epaisseur: 25, umur0: 0.28 },
		{ epaisseur: 30, umur0: 0.23 },
		{ epaisseur: 35, umur0: 0.2 },
		{ epaisseur: 40, umur0: 0.18 },
		{ epaisseur: 45, borne: "≥", umur0: 0.16 },
	],
	"Murs en ossature bois avec remplissage tout venant": 1.7,
	"Murs en ossature bois sans remplissage": [
		{ epaisseur: 8, borne: "≤", umur0: 3 },
		{ epaisseur: 10, umur0: 2.7 },
		{ epaisseur: 13, umur0: 2.35 },
		{ epaisseur: 18, umur0: 1.98 },
		{ epaisseur: 24, umur0: 1.65 },
		{ epaisseur: 32, borne: "≥", umur0: 1.35 },
	],
} satisfies Record<string, Grille | number>;

export default umur0;
