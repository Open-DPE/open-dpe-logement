import { enveloppe } from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";

const sw = defineTable({
	titre: "Facteur solaire",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "6.2.1 Détermination du facteur solaire",
	},
	get: (q: Query): number => {
		const parMateriau = TABLE[readPose(q)];
		const vitrage = readVitrage(q);
		const materiau = readMateriau(q);

		switch (materiau) {
			case "Bois / Bois-métal":
				return parMateriau[materiau][readTypeBaieBois(q)][vitrage];
			case "PVC":
				return parMateriau[materiau][readTypeBaiePVC(q)][vitrage];
			case "Métal avec rupture de pont thermique":
			case "Métal":
				return parMateriau[materiau][readTypeBaieMetal(q)][vitrage];
		}
	},
});

type Query = {
	type_baie: Exclude<
		enveloppe.baie.TypeBaie,
		| typeof enveloppe.baie.TypeBaie.brique_verre_creuse
		| typeof enveloppe.baie.TypeBaie.brique_verre_pleine
		| typeof enveloppe.baie.TypeBaie.polycarbonate
	>;
	type_vitrage: Exclude<
		enveloppe.paroi.TypeVitrage,
		| typeof enveloppe.paroi.TypeVitrage.brique_verre
		| typeof enveloppe.paroi.TypeVitrage.polycarbonate
	>;
	type_pose: enveloppe.paroi.TypePose;
	materiau: enveloppe.paroi.MateriauMenuiserie;
	soubassement: boolean;
	rupteur_pont_thermique: boolean;
};

const readPose = (q: Query) => {
	switch (q.type_pose) {
		case enveloppe.paroi.TypePose.nu_exterieur:
			return "Fenêtre ou porte-fenêtre au nu extérieur";
		case enveloppe.paroi.TypePose.nu_interieur:
		case enveloppe.paroi.TypePose.tunnel:
			return "Fenêtre ou porte-fenêtre au nu intérieur ou en tunnel";
	}
};

const readMateriau = (q: Query): Materiau => {
	switch (q.materiau) {
		case enveloppe.paroi.MateriauMenuiserie.bois:
		case enveloppe.paroi.MateriauMenuiserie.bois_metal:
			return "Bois / Bois-métal";
		case enveloppe.paroi.MateriauMenuiserie.pvc:
			return "PVC";
		case enveloppe.paroi.MateriauMenuiserie.metal:
			return q.rupteur_pont_thermique
				? "Métal avec rupture de pont thermique"
				: "Métal";
	}
};

/** Bois : seule la porte-fenêtre battante distingue le soubassement */
const readTypeBaieBois = (q: Query) => {
	switch (q.type_baie) {
		case enveloppe.baie.TypeBaie.fenetre_battante:
			return "Fenêtre battante";
		case enveloppe.baie.TypeBaie.fenetre_coulissante:
			return "Fenêtre coulissante";
		case enveloppe.baie.TypeBaie.porte_fenetre_battante:
			return q.soubassement
				? "Porte-fenêtre battante avec soubassement"
				: "Porte-fenêtre battante ou coulissante sans soubassement";
		case enveloppe.baie.TypeBaie.porte_fenetre_coulissante:
			return "Porte-fenêtre battante ou coulissante sans soubassement";
	}
};

/** PVC : seule la porte-fenêtre battante distingue le soubassement */
const readTypeBaiePVC = (q: Query) => {
	switch (q.type_baie) {
		case enveloppe.baie.TypeBaie.fenetre_battante:
			return "Fenêtre battante";
		case enveloppe.baie.TypeBaie.fenetre_coulissante:
			return "Fenêtre coulissante";
		case enveloppe.baie.TypeBaie.porte_fenetre_battante:
			return q.soubassement
				? "Porte-fenêtre battante avec soubassement"
				: "Porte-fenêtre battante sans soubassement";
		case enveloppe.baie.TypeBaie.porte_fenetre_coulissante:
			return "Porte-fenêtre coulissante";
	}
};

/** Métal : pas de distinction du soubassement dans le corpus */
const readTypeBaieMetal = (q: Query) => {
	switch (q.type_baie) {
		case enveloppe.baie.TypeBaie.fenetre_battante:
			return "Fenêtre battante";
		case enveloppe.baie.TypeBaie.fenetre_coulissante:
			return "Fenêtre coulissante";
		case enveloppe.baie.TypeBaie.porte_fenetre_battante:
			return "Porte-fenêtre battante";
		case enveloppe.baie.TypeBaie.porte_fenetre_coulissante:
			return "Porte-fenêtre coulissante";
	}
};

const readVitrage = (q: Query) => {
	switch (q.type_vitrage) {
		case enveloppe.paroi.TypeVitrage.simple_vitrage:
			return "Simple vitrage";
		case enveloppe.paroi.TypeVitrage.double_vitrage:
			return "Double vitrage";
		case enveloppe.paroi.TypeVitrage.double_vitrage_fe:
			return "Double vitrage VIR";
		case enveloppe.paroi.TypeVitrage.triple_vitrage:
			return "Triple vitrage";
		case enveloppe.paroi.TypeVitrage.triple_vitrage_fe:
			return "Triple vitrage VIR";
	}
};

type Materiau =
	| "Bois / Bois-métal"
	| "PVC"
	| "Métal avec rupture de pont thermique"
	| "Métal";

const TABLE = {
	"Fenêtre ou porte-fenêtre au nu extérieur": {
		"Bois / Bois-métal": {
			"Fenêtre battante": {
				"Simple vitrage": 0.58,
				"Double vitrage": 0.52,
				"Double vitrage VIR": 0.45,
				"Triple vitrage": 0.46,
				"Triple vitrage VIR": 0.41,
			},
			"Fenêtre coulissante": {
				"Simple vitrage": 0.58,
				"Double vitrage": 0.52,
				"Double vitrage VIR": 0.45,
				"Triple vitrage": 0.46,
				"Triple vitrage VIR": 0.41,
			},
			"Porte-fenêtre battante ou coulissante sans soubassement": {
				"Simple vitrage": 0.62,
				"Double vitrage": 0.55,
				"Double vitrage VIR": 0.48,
				"Triple vitrage": 0.49,
				"Triple vitrage VIR": 0.44,
			},
			"Porte-fenêtre battante avec soubassement": {
				"Simple vitrage": 0.53,
				"Double vitrage": 0.48,
				"Double vitrage VIR": 0.41,
				"Triple vitrage": 0.42,
				"Triple vitrage VIR": 0.38,
			},
		},
		PVC: {
			"Fenêtre battante": {
				"Simple vitrage": 0.54,
				"Double vitrage": 0.48,
				"Double vitrage VIR": 0.42,
				"Triple vitrage": 0.43,
				"Triple vitrage VIR": 0.39,
			},
			"Porte-fenêtre battante sans soubassement": {
				"Simple vitrage": 0.57,
				"Double vitrage": 0.51,
				"Double vitrage VIR": 0.44,
				"Triple vitrage": 0.45,
				"Triple vitrage VIR": 0.4,
			},
			"Porte-fenêtre battante avec soubassement": {
				"Simple vitrage": 0.5,
				"Double vitrage": 0.45,
				"Double vitrage VIR": 0.39,
				"Triple vitrage": 0.4,
				"Triple vitrage VIR": 0.36,
			},
			"Fenêtre coulissante": {
				"Simple vitrage": 0.6,
				"Double vitrage": 0.54,
				"Double vitrage VIR": 0.46,
				"Triple vitrage": 0.47,
				"Triple vitrage VIR": 0.43,
			},
			"Porte-fenêtre coulissante": {
				"Simple vitrage": 0.64,
				"Double vitrage": 0.57,
				"Double vitrage VIR": 0.49,
				"Triple vitrage": 0.51,
				"Triple vitrage VIR": 0.45,
			},
		},
		"Métal avec rupture de pont thermique": {
			"Fenêtre battante": {
				"Simple vitrage": 0.59,
				"Double vitrage": 0.53,
				"Double vitrage VIR": 0.46,
				"Triple vitrage": 0.47,
				"Triple vitrage VIR": 0.42,
			},
			"Porte-fenêtre battante": {
				"Simple vitrage": 0.63,
				"Double vitrage": 0.56,
				"Double vitrage VIR": 0.48,
				"Triple vitrage": 0.5,
				"Triple vitrage VIR": 0.45,
			},
			"Fenêtre coulissante": {
				"Simple vitrage": 0.65,
				"Double vitrage": 0.58,
				"Double vitrage VIR": 0.5,
				"Triple vitrage": 0.52,
				"Triple vitrage VIR": 0.46,
			},
			"Porte-fenêtre coulissante": {
				"Simple vitrage": 0.7,
				"Double vitrage": 0.62,
				"Double vitrage VIR": 0.54,
				"Triple vitrage": 0.55,
				"Triple vitrage VIR": 0.5,
			},
		},
		Métal: {
			"Fenêtre battante": {
				"Simple vitrage": 0.61,
				"Double vitrage": 0.55,
				"Double vitrage VIR": 0.48,
				"Triple vitrage": 0.49,
				"Triple vitrage VIR": 0.44,
			},
			"Porte-fenêtre battante": {
				"Simple vitrage": 0.64,
				"Double vitrage": 0.58,
				"Double vitrage VIR": 0.5,
				"Triple vitrage": 0.52,
				"Triple vitrage VIR": 0.47,
			},
			"Fenêtre coulissante": {
				"Simple vitrage": 0.67,
				"Double vitrage": 0.6,
				"Double vitrage VIR": 0.52,
				"Triple vitrage": 0.53,
				"Triple vitrage VIR": 0.48,
			},
			"Porte-fenêtre coulissante": {
				"Simple vitrage": 0.71,
				"Double vitrage": 0.64,
				"Double vitrage VIR": 0.55,
				"Triple vitrage": 0.56,
				"Triple vitrage VIR": 0.51,
			},
		},
	},
	"Fenêtre ou porte-fenêtre au nu intérieur ou en tunnel": {
		"Bois / Bois-métal": {
			"Fenêtre battante": {
				"Simple vitrage": 0.52,
				"Double vitrage": 0.47,
				"Double vitrage VIR": 0.4,
				"Triple vitrage": 0.41,
				"Triple vitrage VIR": 0.37,
			},
			"Fenêtre coulissante": {
				"Simple vitrage": 0.52,
				"Double vitrage": 0.47,
				"Double vitrage VIR": 0.4,
				"Triple vitrage": 0.41,
				"Triple vitrage VIR": 0.37,
			},
			"Porte-fenêtre battante ou coulissante sans soubassement": {
				"Simple vitrage": 0.56,
				"Double vitrage": 0.5,
				"Double vitrage VIR": 0.43,
				"Triple vitrage": 0.44,
				"Triple vitrage VIR": 0.4,
			},
			"Porte-fenêtre battante avec soubassement": {
				"Simple vitrage": 0.48,
				"Double vitrage": 0.43,
				"Double vitrage VIR": 0.37,
				"Triple vitrage": 0.38,
				"Triple vitrage VIR": 0.34,
			},
		},
		PVC: {
			"Fenêtre battante": {
				"Simple vitrage": 0.49,
				"Double vitrage": 0.44,
				"Double vitrage VIR": 0.38,
				"Triple vitrage": 0.39,
				"Triple vitrage VIR": 0.35,
			},
			"Porte-fenêtre battante sans soubassement": {
				"Simple vitrage": 0.51,
				"Double vitrage": 0.46,
				"Double vitrage VIR": 0.39,
				"Triple vitrage": 0.4,
				"Triple vitrage VIR": 0.36,
			},
			"Porte-fenêtre battante avec soubassement": {
				"Simple vitrage": 0.45,
				"Double vitrage": 0.4,
				"Double vitrage VIR": 0.35,
				"Triple vitrage": 0.36,
				"Triple vitrage VIR": 0.32,
			},
			"Fenêtre coulissante": {
				"Simple vitrage": 0.54,
				"Double vitrage": 0.48,
				"Double vitrage VIR": 0.41,
				"Triple vitrage": 0.43,
				"Triple vitrage VIR": 0.38,
			},
			"Porte-fenêtre coulissante": {
				"Simple vitrage": 0.57,
				"Double vitrage": 0.51,
				"Double vitrage VIR": 0.44,
				"Triple vitrage": 0.45,
				"Triple vitrage VIR": 0.41,
			},
		},
		"Métal avec rupture de pont thermique": {
			"Fenêtre battante": {
				"Simple vitrage": 0.53,
				"Double vitrage": 0.48,
				"Double vitrage VIR": 0.41,
				"Triple vitrage": 0.42,
				"Triple vitrage VIR": 0.38,
			},
			"Porte-fenêtre battante": {
				"Simple vitrage": 0.56,
				"Double vitrage": 0.51,
				"Double vitrage VIR": 0.44,
				"Triple vitrage": 0.45,
				"Triple vitrage VIR": 0.4,
			},
			"Fenêtre coulissante": {
				"Simple vitrage": 0.58,
				"Double vitrage": 0.52,
				"Double vitrage VIR": 0.45,
				"Triple vitrage": 0.46,
				"Triple vitrage VIR": 0.42,
			},
			"Porte-fenêtre coulissante": {
				"Simple vitrage": 0.63,
				"Double vitrage": 0.56,
				"Double vitrage VIR": 0.48,
				"Triple vitrage": 0.5,
				"Triple vitrage VIR": 0.45,
			},
		},
		Métal: {
			"Fenêtre battante": {
				"Simple vitrage": 0.55,
				"Double vitrage": 0.49,
				"Double vitrage VIR": 0.43,
				"Triple vitrage": 0.44,
				"Triple vitrage VIR": 0.4,
			},
			"Porte-fenêtre battante": {
				"Simple vitrage": 0.58,
				"Double vitrage": 0.52,
				"Double vitrage VIR": 0.45,
				"Triple vitrage": 0.46,
				"Triple vitrage VIR": 0.42,
			},
			"Fenêtre coulissante": {
				"Simple vitrage": 0.6,
				"Double vitrage": 0.54,
				"Double vitrage VIR": 0.47,
				"Triple vitrage": 0.48,
				"Triple vitrage VIR": 0.43,
			},
			"Porte-fenêtre coulissante": {
				"Simple vitrage": 0.64,
				"Double vitrage": 0.57,
				"Double vitrage VIR": 0.49,
				"Triple vitrage": 0.51,
				"Triple vitrage VIR": 0.46,
			},
		},
	},
};

export default sw;
