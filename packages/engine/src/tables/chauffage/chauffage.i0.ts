import * as s from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";

/**
 * Coefficient d'intermittence (§8), lu en quatre temps :
 *
 * 1. Grille : type de bâtiment, chauffage individuel ou collectif, inertie ou
 *    comptage individuel.
 * 2. Tableau : avec ou sans régulation pièce par pièce
 *    (`chauffage . systeme . regulation zonale`). Le tableau sans régulation
 *    ne porte ni le chauffage divisé, ni les équipements d'intermittence par
 *    pièce.
 * 3. Avec régulation : type de chauffage x type d'émission x équipement
 *    d'intermittence. La régulation zonale déclarée (`regulation`) fournit les
 *    colonnes par pièce, la programmation centrale les autres colonnes.
 * 4. Sans régulation : type d'émission x programmation centrale.
 */
const i0 = defineTable({
	titre: "Coefficient d'intermittence",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "8 Modélisation de l'intermittence",
	},
	note: "Les cases « — » du corpus (plancher chauffant avec détection de présence) sont lues sans la détection de présence.",
	get: (q: Query): number => {
		const tableau = readTableau(q);
		const chauffage = readTypeChauffage(q);
		const emission = readEmission(q);
		const colonne = readColonne(q, tableau);
		const value = readGrille(q)[tableau][chauffage]?.[emission]?.[colonne];
		if (value === undefined)
			throw new Error(
				`[Table] I0 non défini : ${tableau}, ${chauffage}, ${emission}, ${colonne}`,
			);
		return value;
	},
});

type Query = {
	type_batiment: s.batiment.TypeBatiment;
	type_chauffage: s.chauffage.TypeChauffage;
	chauffage_collectif: boolean;
	comptage_individuel: boolean;
	type_emission: s.chauffage.systeme.TypeEmission;
	inertie: s.enveloppe.Inertie;
	/** Présence d'une régulation pièce par pièce (`chauffage . systeme . regulation zonale`) */
	regulation_zonale: boolean;
	type_regulation: s.chauffage.installation.TypeRegulation;
	type_programmation: s.chauffage.installation.TypeProgrammation;
};

/** Immeuble collectif avec chauffage collectif */
const isCollectif = (q: Query): boolean =>
	q.type_batiment === s.batiment.TypeBatiment.immeuble && q.chauffage_collectif;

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

const readTableau = (q: Query): Tableau =>
	q.regulation_zonale
		? "Avec régulation pièce par pièce"
		: "Sans régulation pièce par pièce";

/** Le chauffage collectif est toujours central */
const readTypeChauffage = (q: Query): TypeChauffage =>
	!isCollectif(q) && q.type_chauffage === s.chauffage.TypeChauffage.divise
		? "Chauffage divisé"
		: "Chauffage central";

const readEmission = (q: Query): Emission => {
	switch (q.type_emission) {
		case s.chauffage.systeme.TypeEmission.air_souffle:
			return "Air soufflé";
		case s.chauffage.systeme.TypeEmission.radiateur:
			return readTypeChauffage(q) === "Chauffage divisé"
				? "Radiateur / Convecteur"
				: "Radiateur";
		case s.chauffage.systeme.TypeEmission.plafond_chauffant:
			return "Plafond chauffant";
		case s.chauffage.systeme.TypeEmission.plancher_chauffant:
			return "Plancher chauffant";
	}
};

/**
 * Équipement d'intermittence. Sans régulation pièce par pièce, seule la
 * programmation centrale est lue.
 */
const readColonne = (q: Query, tableau: Tableau): Programmation => {
	const avec = tableau === "Avec régulation pièce par pièce";
	// Pas de valeur avec détection pour le plancher chauffant (« — ») : détection ignorée
	const detection =
		avec &&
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
	if (
		avec &&
		q.type_regulation !== s.chauffage.installation.TypeRegulation.absent
	)
		return "Par pièce avec min. T°";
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

type Tableau =
	"Avec régulation pièce par pièce" | "Sans régulation pièce par pièce";

type TypeChauffage = "Chauffage divisé" | "Chauffage central";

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
	[t in Tableau]: {
		[c in TypeChauffage]?: {
			[e in Emission]?: { [p in Programmation]?: number };
		};
	};
};

const I0 = {
	"Maisons individuelles": {
		"Inertie légère ou moyenne": {
			"Avec régulation pièce par pièce": {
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
				"Chauffage central": {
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
			},
			"Sans régulation pièce par pièce": {
				"Chauffage central": {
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
		},
		"Inertie lourde ou très lourde": {
			"Avec régulation pièce par pièce": {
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
				"Chauffage central": {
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
			},
			"Sans régulation pièce par pièce": {
				"Chauffage central": {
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
	},
	"Immeubles collectifs avec chauffage individuel": {
		"Avec régulation pièce par pièce": {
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
			"Chauffage central": {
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
		},
		"Sans régulation pièce par pièce": {
			"Chauffage central": {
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
	},
	"Immeubles collectifs avec chauffage collectif": {
		"Absence de comptage individuel": {
			"Avec régulation pièce par pièce": {
				"Chauffage central": {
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
			},
			"Sans régulation pièce par pièce": {
				"Chauffage central": {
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
		},
		"Présence d'un comptage individuel": {
			"Avec régulation pièce par pièce": {
				"Chauffage central": {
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
			},
			"Sans régulation pièce par pièce": {
				"Chauffage central": {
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
	},
} satisfies Record<string, Record<string, Grille> | Grille>;

export default i0;
