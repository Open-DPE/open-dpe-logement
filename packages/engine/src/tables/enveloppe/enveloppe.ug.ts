import { enveloppe } from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";

const ug = defineTable({
	titre: "Coefficient de transmission thermique des vitrages",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "3.3.1 Détermination de la performance du vitrage Ug",
	},
	get: (q: Query): number => {
		const grille = TABLE[readVitrage(q)][readRemplissage(q)];
		const match = grille.find((item) => item.epaisseur === q.epaisseur_lame);
		if (match) return match.ug;
		for (let i = grille.length - 1; i >= 0; i--) {
			if (q.epaisseur_lame >= grille[i]!.epaisseur) return grille[i]!.ug;
		}
		return grille[0]!.ug;
	},
});

type Query = {
	type_vitrage: Exclude<
		enveloppe.paroi.TypeVitrage,
		| typeof enveloppe.paroi.TypeVitrage.brique_verre
		| typeof enveloppe.paroi.TypeVitrage.polycarbonate
		| typeof enveloppe.paroi.TypeVitrage.simple_vitrage
	>;
	nature_lame_air: enveloppe.baie.NatureLameAir;
	epaisseur_lame: number;
	inclinaison: number;
};

const readVitrage = (q: Query): TypeVitrage => {
	const { type_vitrage, inclinaison } = q;
	switch (type_vitrage) {
		case enveloppe.paroi.TypeVitrage.double_vitrage:
			return inclinaison >= 75
				? "Double vitrage vertical non traité"
				: "Double vitrage horizontal non traité";
		case enveloppe.paroi.TypeVitrage.double_vitrage_fe:
			return inclinaison >= 75
				? "Double vitrage vertical peu émissif"
				: "Double vitrage horizontal peu émissif";
		case enveloppe.paroi.TypeVitrage.triple_vitrage:
			return inclinaison >= 75
				? "Triple vitrage vertical non traité"
				: "Triple vitrage horizontal non traité";
		case enveloppe.paroi.TypeVitrage.triple_vitrage_fe:
			return inclinaison >= 75
				? "Triple vitrage vertical peu émissif"
				: "Triple vitrage horizontal peu émissif";
	}
};

const readRemplissage = (q: Query) => {
	switch (q.nature_lame_air) {
		case enveloppe.baie.NatureLameAir.air:
			return "Remplissage air sec ou inconnu";
		case enveloppe.baie.NatureLameAir.argon:
		case enveloppe.baie.NatureLameAir.krypton:
			return "Argon ou Krypton";
	}
};

type TypeVitrage =
	| "Double vitrage vertical non traité"
	| "Double vitrage vertical peu émissif"
	| "Double vitrage horizontal non traité"
	| "Double vitrage horizontal peu émissif"
	| "Triple vitrage vertical non traité"
	| "Triple vitrage vertical peu émissif"
	| "Triple vitrage horizontal non traité"
	| "Triple vitrage horizontal peu émissif";

const TABLE = {
	"Double vitrage vertical non traité": {
		"Remplissage air sec ou inconnu": [
			{ epaisseur: 6, ug: 3.3 },
			{ epaisseur: 8, ug: 3.1 },
			{ epaisseur: 10, ug: 2.9 },
			{ epaisseur: 12, ug: 2.8 },
			{ epaisseur: 14, ug: 2.8 },
			{ epaisseur: 15, ug: 2.7 },
			{ epaisseur: 16, ug: 2.7 },
			{ epaisseur: 18, ug: 2.7 },
			{ epaisseur: 20, ug: 2.7 },
		],
		"Argon ou Krypton": [
			{ epaisseur: 6, ug: 3 },
			{ epaisseur: 8, ug: 2.9 },
			{ epaisseur: 10, ug: 2.8 },
			{ epaisseur: 12, ug: 2.7 },
			{ epaisseur: 14, ug: 2.6 },
			{ epaisseur: 15, ug: 2.6 },
			{ epaisseur: 16, ug: 2.6 },
			{ epaisseur: 18, ug: 2.6 },
			{ epaisseur: 20, ug: 2.6 },
		],
	},
	"Double vitrage vertical peu émissif": {
		"Remplissage air sec ou inconnu": [
			{ epaisseur: 6, ug: 2.45 },
			{ epaisseur: 8, ug: 2.1 },
			{ epaisseur: 10, ug: 1.8 },
			{ epaisseur: 12, ug: 1.6 },
			{ epaisseur: 14, ug: 1.5 },
			{ epaisseur: 15, ug: 1.4 },
			{ epaisseur: 16, ug: 1.4 },
			{ epaisseur: 18, ug: 1.4 },
			{ epaisseur: 20, ug: 1.4 },
		],
		"Argon ou Krypton": [
			{ epaisseur: 6, ug: 2 },
			{ epaisseur: 8, ug: 1.7 },
			{ epaisseur: 10, ug: 1.4 },
			{ epaisseur: 12, ug: 1.3 },
			{ epaisseur: 14, ug: 1.2 },
			{ epaisseur: 15, ug: 1.1 },
			{ epaisseur: 16, ug: 1.1 },
			{ epaisseur: 18, ug: 1.1 },
			{ epaisseur: 20, ug: 1.1 },
		],
	},
	"Double vitrage horizontal non traité": {
		"Remplissage air sec ou inconnu": [
			{ epaisseur: 6, ug: 3.7 },
			{ epaisseur: 8, ug: 3.4 },
			{ epaisseur: 10, ug: 3.2 },
			{ epaisseur: 12, ug: 3.1 },
			{ epaisseur: 14, ug: 3.1 },
			{ epaisseur: 15, ug: 2.9 },
			{ epaisseur: 16, ug: 2.9 },
			{ epaisseur: 18, ug: 2.9 },
			{ epaisseur: 20, ug: 2.9 },
		],
		"Argon ou Krypton": [
			{ epaisseur: 6, ug: 3.3 },
			{ epaisseur: 8, ug: 3.2 },
			{ epaisseur: 10, ug: 3.1 },
			{ epaisseur: 12, ug: 2.9 },
			{ epaisseur: 14, ug: 2.8 },
			{ epaisseur: 15, ug: 2.8 },
			{ epaisseur: 16, ug: 2.8 },
			{ epaisseur: 18, ug: 2.8 },
			{ epaisseur: 20, ug: 2.8 },
		],
	},
	"Double vitrage horizontal peu émissif": {
		"Remplissage air sec ou inconnu": [
			{ epaisseur: 6, ug: 2.6 },
			{ epaisseur: 8, ug: 2.2 },
			{ epaisseur: 10, ug: 1.9 },
			{ epaisseur: 12, ug: 1.7 },
			{ epaisseur: 14, ug: 1.6 },
			{ epaisseur: 15, ug: 1.5 },
			{ epaisseur: 16, ug: 1.5 },
			{ epaisseur: 18, ug: 1.5 },
			{ epaisseur: 20, ug: 1.5 },
		],
		"Argon ou Krypton": [
			{ epaisseur: 6, ug: 2.1 },
			{ epaisseur: 8, ug: 1.8 },
			{ epaisseur: 10, ug: 1.5 },
			{ epaisseur: 12, ug: 1.4 },
			{ epaisseur: 14, ug: 1.2 },
			{ epaisseur: 15, ug: 1.1 },
			{ epaisseur: 16, ug: 1.1 },
			{ epaisseur: 18, ug: 1.1 },
			{ epaisseur: 20, ug: 1.1 },
		],
	},
	"Triple vitrage vertical non traité": {
		"Remplissage air sec ou inconnu": [
			{ epaisseur: 6, ug: 2.3 },
			{ epaisseur: 8, ug: 2.1 },
			{ epaisseur: 10, ug: 2 },
			{ epaisseur: 12, ug: 1.9 },
			{ epaisseur: 14, ug: 1.8 },
			{ epaisseur: 15, ug: 1.8 },
			{ epaisseur: 16, ug: 1.8 },
			{ epaisseur: 18, ug: 1.7 },
			{ epaisseur: 20, ug: 1.7 },
		],
		"Argon ou Krypton": [
			{ epaisseur: 6, ug: 2.1 },
			{ epaisseur: 8, ug: 1.9 },
			{ epaisseur: 10, ug: 1.8 },
			{ epaisseur: 12, ug: 1.8 },
			{ epaisseur: 14, ug: 1.7 },
			{ epaisseur: 15, ug: 1.7 },
			{ epaisseur: 16, ug: 1.7 },
			{ epaisseur: 18, ug: 1.6 },
			{ epaisseur: 20, ug: 1.6 },
		],
	},
	"Triple vitrage vertical peu émissif": {
		"Remplissage air sec ou inconnu": [
			{ epaisseur: 6, ug: 1.7 },
			{ epaisseur: 8, ug: 1.4 },
			{ epaisseur: 10, ug: 1.2 },
			{ epaisseur: 12, ug: 1.1 },
			{ epaisseur: 14, ug: 1 },
			{ epaisseur: 15, ug: 0.9 },
			{ epaisseur: 16, ug: 0.9 },
			{ epaisseur: 18, ug: 0.8 },
			{ epaisseur: 20, ug: 0.8 },
		],
		"Argon ou Krypton": [
			{ epaisseur: 6, ug: 1.5 },
			{ epaisseur: 8, ug: 1.2 },
			{ epaisseur: 10, ug: 1 },
			{ epaisseur: 12, ug: 0.9 },
			{ epaisseur: 14, ug: 0.8 },
			{ epaisseur: 15, ug: 0.7 },
			{ epaisseur: 16, ug: 0.7 },
			{ epaisseur: 18, ug: 0.6 },
			{ epaisseur: 20, ug: 0.6 },
		],
	},
	"Triple vitrage horizontal non traité": {
		"Remplissage air sec ou inconnu": [
			{ epaisseur: 6, ug: 2.5 },
			{ epaisseur: 8, ug: 2.2 },
			{ epaisseur: 10, ug: 2.1 },
			{ epaisseur: 12, ug: 2 },
			{ epaisseur: 14, ug: 1.9 },
			{ epaisseur: 15, ug: 1.9 },
			{ epaisseur: 16, ug: 1.9 },
			{ epaisseur: 18, ug: 1.8 },
			{ epaisseur: 20, ug: 1.8 },
		],
		"Argon ou Krypton": [
			{ epaisseur: 6, ug: 2.2 },
			{ epaisseur: 8, ug: 2 },
			{ epaisseur: 10, ug: 1.9 },
			{ epaisseur: 12, ug: 1.9 },
			{ epaisseur: 14, ug: 1.8 },
			{ epaisseur: 15, ug: 1.8 },
			{ epaisseur: 16, ug: 1.8 },
			{ epaisseur: 18, ug: 1.7 },
			{ epaisseur: 20, ug: 1.7 },
		],
	},
	"Triple vitrage horizontal peu émissif": {
		"Remplissage air sec ou inconnu": [
			{ epaisseur: 6, ug: 1.8 },
			{ epaisseur: 8, ug: 1.5 },
			{ epaisseur: 10, ug: 1.2 },
			{ epaisseur: 12, ug: 1.1 },
			{ epaisseur: 14, ug: 1 },
			{ epaisseur: 15, ug: 0.9 },
			{ epaisseur: 16, ug: 0.9 },
			{ epaisseur: 18, ug: 0.8 },
			{ epaisseur: 20, ug: 0.8 },
		],
		"Argon ou Krypton": [
			{ epaisseur: 6, ug: 1.6 },
			{ epaisseur: 8, ug: 1.2 },
			{ epaisseur: 10, ug: 1 },
			{ epaisseur: 12, ug: 0.9 },
			{ epaisseur: 14, ug: 0.8 },
			{ epaisseur: 15, ug: 0.7 },
			{ epaisseur: 16, ug: 0.7 },
			{ epaisseur: 18, ug: 0.6 },
			{ epaisseur: 20, ug: 0.6 },
		],
	},
};

export default ug;
