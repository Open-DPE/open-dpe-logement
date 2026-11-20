import * as s from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";

const i0 = defineTable({
	titre: "Coefficient d'intermittence",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "8 Modélisation de l'intermittence",
	},
	note: "Les cases « — » du corpus (plancher chauffant avec détection de présence) sont lues sans la détection de présence.",
	// Lecture totale : toute combinaison d'entrées désigne une case renseignée
	// (détection ⇒ régulation zonale ⇒ ligne « avec régulation » ; plancher chauffant sans détection)
	get: (q: Query): number =>
		readGrille(q)[readLigne(q)]![readEmission(q)]![readProgrammation(q)]!,
});

type Query = {
	type_batiment: s.batiment.TypeBatiment;
	type_chauffage: s.chauffage.TypeChauffage;
	chauffage_collectif: boolean;
	comptage_individuel: boolean;
	type_emission: s.chauffage.systeme.TypeEmission;
	inertie: s.enveloppe.Inertie;
	type_regulation: s.chauffage.installation.TypeRegulation;
	type_programmation: s.chauffage.installation.TypeProgrammation;
};

/** Immeuble collectif avec chauffage collectif */
const isCollectif = (q: Query): boolean =>
	q.type_batiment === s.batiment.TypeBatiment.immeuble && q.chauffage_collectif;

/** Régulation pièce par pièce : toute régulation zonale (§8) */
const isRegulation = (q: Query): boolean =>
	q.type_regulation !== s.chauffage.installation.TypeRegulation.absent;

const readGrille = (q: Query): Grille => {
	if (q.type_batiment === s.batiment.TypeBatiment.maison) {
		switch (q.inertie) {
			case "legere":
			case "moyenne":
				return I0["Maisons individuelles"]["Inertie légère ou moyenne"];
			case "lourde":
			case "tres_lourde":
				return I0["Maisons individuelles"]["Inertie lourde ou très lourde"];
		}
	}
	if (isCollectif(q))
		return q.comptage_individuel
			? I0["Immeubles collectifs avec chauffage collectif"][
					"Présence d'un comptage individuel"
				]
			: I0["Immeubles collectifs avec chauffage collectif"][
					"Absence de comptage individuel"
				];
	return I0["Immeubles collectifs avec chauffage individuel"];
};

/** Le chauffage divisé ne figure qu'avec régulation pièce par pièce dans le corpus */
const readLigne = (q: Query): Ligne => {
	if (!isCollectif(q) && q.type_chauffage === s.chauffage.TypeChauffage.divise)
		return "Chauffage divisé";
	return isRegulation(q)
		? "Chauffage central avec régulation pièce par pièce"
		: "Chauffage central sans régulation pièce par pièce";
};

const readEmission = (q: Query): Emission => {
	switch (q.type_emission) {
		case s.chauffage.systeme.TypeEmission.air_souffle:
			return "Air soufflé";
		case s.chauffage.systeme.TypeEmission.radiateur:
			return readLigne(q) === "Chauffage divisé"
				? "Radiateur / Convecteur"
				: "Radiateur";
		case s.chauffage.systeme.TypeEmission.plafond_chauffant:
			return "Plafond chauffant";
		case s.chauffage.systeme.TypeEmission.plancher_chauffant:
			return "Plancher chauffant";
	}
};

/**
 * Colonne « équipement d'intermittence » (§8) : la régulation zonale fournit la
 * programmation par pièce et la détection de présence, la programmation centrale
 * les colonnes Absent / Central.
 */
const readProgrammation = (q: Query): Programmation => {
	// Pas de valeur avec détection pour le plancher chauffant (« — ») : détection ignorée
	const detection =
		q.type_regulation ===
			s.chauffage.installation.TypeRegulation.avec_detection_presence &&
		q.type_emission !== s.chauffage.systeme.TypeEmission.plancher_chauffant;
	if (isCollectif(q)) {
		if (detection) return "Central collectif + détection";
		return q.type_programmation ===
			s.chauffage.installation.TypeProgrammation.absent
			? "Absent"
			: "Central collectif";
	}
	if (detection) return "Par pièce avec min. T° + détection";
	if (isRegulation(q)) return "Par pièce avec min. T°";
	switch (q.type_programmation) {
		case s.chauffage.installation.TypeProgrammation.absent:
			return "Absent";
		case s.chauffage.installation.TypeProgrammation
			.central_sans_minimum_temperature:
			return "Central sans min. T°";
		case s.chauffage.installation.TypeProgrammation
			.central_avec_minimum_temperature:
			return "Central avec min. T°";
	}
};

type Ligne =
	| "Chauffage divisé"
	| "Chauffage central avec régulation pièce par pièce"
	| "Chauffage central sans régulation pièce par pièce";

type Emission =
	| "Air soufflé"
	| "Radiateur / Convecteur"
	| "Radiateur"
	| "Plafond chauffant"
	| "Plancher chauffant";

type Programmation =
	| "Absent"
	| "Central sans min. T°"
	| "Central avec min. T°"
	| "Par pièce avec min. T°"
	| "Par pièce avec min. T° + détection"
	| "Central collectif"
	| "Central collectif + détection";

/** Cases absentes : non définies par le corpus (« — » ou vide) */
type Grille = {
	[l in Ligne]?: { [e in Emission]?: { [p in Programmation]?: number } };
};

const I0 = {
	"Maisons individuelles": {
		"Inertie légère ou moyenne": {
			"Chauffage divisé": {
				"Air soufflé": {
					Absent: 0.84,
					"Central sans min. T°": 0.83,
					"Central avec min. T°": 0.81,
					"Par pièce avec min. T°": 0.77,
					"Par pièce avec min. T° + détection": 0.75,
				},
				"Radiateur / Convecteur": {
					Absent: 0.84,
					"Central sans min. T°": 0.83,
					"Central avec min. T°": 0.81,
					"Par pièce avec min. T°": 0.77,
					"Par pièce avec min. T° + détection": 0.75,
				},
				"Plafond chauffant": {
					Absent: 0.84,
					"Central sans min. T°": 0.83,
					"Central avec min. T°": 0.81,
					"Par pièce avec min. T°": 0.77,
					"Par pièce avec min. T° + détection": 0.75,
				},
				"Plancher chauffant": {
					Absent: 0.9,
					"Central sans min. T°": 0.89,
					"Central avec min. T°": 0.88,
					"Par pièce avec min. T°": 0.86,
				},
			},
			"Chauffage central avec régulation pièce par pièce": {
				"Air soufflé": {
					Absent: 0.86,
					"Central sans min. T°": 0.85,
					"Central avec min. T°": 0.83,
					"Par pièce avec min. T°": 0.79,
					"Par pièce avec min. T° + détection": 0.77,
				},
				Radiateur: {
					Absent: 0.88,
					"Central sans min. T°": 0.87,
					"Central avec min. T°": 0.85,
					"Par pièce avec min. T°": 0.82,
					"Par pièce avec min. T° + détection": 0.8,
				},
				"Plafond chauffant": {
					Absent: 0.88,
					"Central sans min. T°": 0.87,
					"Central avec min. T°": 0.85,
					"Par pièce avec min. T°": 0.82,
					"Par pièce avec min. T° + détection": 0.8,
				},
				"Plancher chauffant": {
					Absent: 0.9,
					"Central sans min. T°": 0.89,
					"Central avec min. T°": 0.88,
					"Par pièce avec min. T°": 0.86,
				},
			},
			"Chauffage central sans régulation pièce par pièce": {
				"Air soufflé": {
					Absent: 0.9,
					"Central sans min. T°": 0.89,
					"Central avec min. T°": 0.87,
				},
				Radiateur: {
					Absent: 0.91,
					"Central sans min. T°": 0.9,
					"Central avec min. T°": 0.88,
				},
				"Plafond chauffant": {
					Absent: 0.91,
					"Central sans min. T°": 0.9,
					"Central avec min. T°": 0.88,
				},
				"Plancher chauffant": {
					Absent: 0.92,
					"Central sans min. T°": 0.91,
					"Central avec min. T°": 0.9,
				},
			},
		},
		"Inertie lourde ou très lourde": {
			"Chauffage divisé": {
				"Air soufflé": {
					Absent: 0.86,
					"Central sans min. T°": 0.85,
					"Central avec min. T°": 0.83,
					"Par pièce avec min. T°": 0.8,
					"Par pièce avec min. T° + détection": 0.78,
				},
				"Radiateur / Convecteur": {
					Absent: 0.86,
					"Central sans min. T°": 0.85,
					"Central avec min. T°": 0.83,
					"Par pièce avec min. T°": 0.8,
					"Par pièce avec min. T° + détection": 0.78,
				},
				"Plafond chauffant": {
					Absent: 0.86,
					"Central sans min. T°": 0.85,
					"Central avec min. T°": 0.83,
					"Par pièce avec min. T°": 0.8,
					"Par pièce avec min. T° + détection": 0.78,
				},
				"Plancher chauffant": {
					Absent: 0.92,
					"Central sans min. T°": 0.91,
					"Central avec min. T°": 0.9,
					"Par pièce avec min. T°": 0.88,
				},
			},
			"Chauffage central avec régulation pièce par pièce": {
				"Air soufflé": {
					Absent: 0.88,
					"Central sans min. T°": 0.87,
					"Central avec min. T°": 0.85,
					"Par pièce avec min. T°": 0.82,
					"Par pièce avec min. T° + détection": 0.8,
				},
				Radiateur: {
					Absent: 0.9,
					"Central sans min. T°": 0.89,
					"Central avec min. T°": 0.87,
					"Par pièce avec min. T°": 0.85,
					"Par pièce avec min. T° + détection": 0.82,
				},
				"Plafond chauffant": {
					Absent: 0.9,
					"Central sans min. T°": 0.89,
					"Central avec min. T°": 0.87,
					"Par pièce avec min. T°": 0.85,
					"Par pièce avec min. T° + détection": 0.82,
				},
				"Plancher chauffant": {
					Absent: 0.92,
					"Central sans min. T°": 0.91,
					"Central avec min. T°": 0.9,
					"Par pièce avec min. T°": 0.88,
				},
			},
			"Chauffage central sans régulation pièce par pièce": {
				"Air soufflé": {
					Absent: 0.91,
					"Central sans min. T°": 0.91,
					"Central avec min. T°": 0.89,
				},
				Radiateur: {
					Absent: 0.93,
					"Central sans min. T°": 0.92,
					"Central avec min. T°": 0.9,
				},
				"Plafond chauffant": {
					Absent: 0.93,
					"Central sans min. T°": 0.92,
					"Central avec min. T°": 0.9,
				},
				"Plancher chauffant": {
					Absent: 0.94,
					"Central sans min. T°": 0.93,
					"Central avec min. T°": 0.92,
				},
			},
		},
	},
	"Immeubles collectifs avec chauffage individuel": {
		"Chauffage divisé": {
			"Air soufflé": {
				Absent: 0.9,
				"Central sans min. T°": 0.89,
				"Central avec min. T°": 0.88,
				"Par pièce avec min. T°": 0.86,
				"Par pièce avec min. T° + détection": 0.83,
			},
			"Radiateur / Convecteur": {
				Absent: 0.9,
				"Central sans min. T°": 0.89,
				"Central avec min. T°": 0.88,
				"Par pièce avec min. T°": 0.86,
				"Par pièce avec min. T° + détection": 0.83,
			},
			"Plafond chauffant": {
				Absent: 0.9,
				"Central sans min. T°": 0.89,
				"Central avec min. T°": 0.88,
				"Par pièce avec min. T°": 0.86,
				"Par pièce avec min. T° + détection": 0.83,
			},
			"Plancher chauffant": {
				Absent: 0.95,
				"Central sans min. T°": 0.94,
				"Central avec min. T°": 0.93,
				"Par pièce avec min. T°": 0.91,
			},
		},
		"Chauffage central avec régulation pièce par pièce": {
			"Air soufflé": {
				Absent: 0.91,
				"Central sans min. T°": 0.9,
				"Central avec min. T°": 0.89,
				"Par pièce avec min. T°": 0.87,
				"Par pièce avec min. T° + détection": 0.84,
			},
			Radiateur: {
				Absent: 0.93,
				"Central sans min. T°": 0.92,
				"Central avec min. T°": 0.91,
				"Par pièce avec min. T°": 0.89,
				"Par pièce avec min. T° + détection": 0.86,
			},
			"Plafond chauffant": {
				Absent: 0.93,
				"Central sans min. T°": 0.92,
				"Central avec min. T°": 0.91,
				"Par pièce avec min. T°": 0.89,
				"Par pièce avec min. T° + détection": 0.86,
			},
			"Plancher chauffant": {
				Absent: 0.95,
				"Central sans min. T°": 0.94,
				"Central avec min. T°": 0.93,
				"Par pièce avec min. T°": 0.91,
			},
		},
		"Chauffage central sans régulation pièce par pièce": {
			"Air soufflé": {
				Absent: 0.95,
				"Central sans min. T°": 0.94,
				"Central avec min. T°": 0.93,
			},
			Radiateur: {
				Absent: 0.96,
				"Central sans min. T°": 0.95,
				"Central avec min. T°": 0.94,
			},
			"Plafond chauffant": {
				Absent: 0.96,
				"Central sans min. T°": 0.95,
				"Central avec min. T°": 0.94,
			},
			"Plancher chauffant": {
				Absent: 0.97,
				"Central sans min. T°": 0.96,
				"Central avec min. T°": 0.95,
			},
		},
	},
	"Immeubles collectifs avec chauffage collectif": {
		"Absence de comptage individuel": {
			"Chauffage central avec régulation pièce par pièce": {
				"Air soufflé": {
					Absent: 1.01,
					"Central collectif": 0.99,
					"Central collectif + détection": 0.96,
				},
				Radiateur: {
					Absent: 1.03,
					"Central collectif": 1.01,
					"Central collectif + détection": 0.98,
				},
				"Plafond chauffant": {
					Absent: 1.03,
					"Central collectif": 1.01,
					"Central collectif + détection": 0.98,
				},
				"Plancher chauffant": {
					Absent: 1.05,
					"Central collectif": 1.03,
				},
			},
			"Chauffage central sans régulation pièce par pièce": {
				"Air soufflé": {
					Absent: 1.03,
					"Central collectif": 1.01,
				},
				Radiateur: {
					Absent: 1.05,
					"Central collectif": 1.03,
				},
				"Plafond chauffant": {
					Absent: 1.05,
					"Central collectif": 1.03,
				},
				"Plancher chauffant": {
					Absent: 1.07,
					"Central collectif": 1.05,
				},
			},
		},
		"Présence d'un comptage individuel": {
			"Chauffage central avec régulation pièce par pièce": {
				"Air soufflé": {
					Absent: 0.93,
					"Central collectif": 0.91,
					"Central collectif + détection": 0.88,
				},
				Radiateur: {
					Absent: 0.95,
					"Central collectif": 0.93,
					"Central collectif + détection": 0.9,
				},
				"Plafond chauffant": {
					Absent: 0.95,
					"Central collectif": 0.93,
					"Central collectif + détection": 0.9,
				},
				"Plancher chauffant": {
					Absent: 0.97,
					"Central collectif": 0.95,
				},
			},
			"Chauffage central sans régulation pièce par pièce": {
				"Air soufflé": {
					Absent: 0.95,
					"Central collectif": 0.93,
				},
				Radiateur: {
					Absent: 0.97,
					"Central collectif": 0.95,
				},
				"Plafond chauffant": {
					Absent: 0.97,
					"Central collectif": 0.95,
				},
				"Plancher chauffant": {
					Absent: 0.99,
					"Central collectif": 0.97,
				},
			},
		},
	},
};

export default i0;
