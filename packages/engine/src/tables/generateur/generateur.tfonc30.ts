import { chauffage, generateur } from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";

const tfonc30 = defineTable({
	titre:
		"Tempérture de fonctionnement des chaudières gaz et fioul à 30% de charge",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section:
			"13.2.1.5 Chaudières basse température et condensation / 13.2.1.6 Chaudières standard",
	},
	get: (q: Query): number => {
		switch (q.mode_combustion) {
			case generateur.ModeCombustion.basse_temperature:
				return TABLE["Chaudières basse température"][readEmission(q)][
					readAnnee(q)
				];
			case generateur.ModeCombustion.condensation:
				return TABLE["Chaudières à condensation"][readEmission(q)][
					readAnnee(q)
				];
			case generateur.ModeCombustion.standard:
				return q.annee_installation_generateur < 1991
					? TABLE["Chaudières standard jusqu'en 1990"][readEmission(q)][
							readAnnee(q)
						]
					: TABLE["Chaudières standard depuis 1991"][readEmission(q)][
							readAnnee(q)
						];
		}
	},
});

type Query = {
	mode_combustion: generateur.ModeCombustion;
	temperature_distribution: chauffage.emetteur.TemperatureDistribution;
	annee_installation_generateur: number;
	annee_installation_emetteur: number;
};

const readEmission = (q: Query) => {
	switch (q.temperature_distribution) {
		case chauffage.emetteur.TemperatureDistribution.basse:
			return "Basse / Plancher ou plafond basse température";
		case chauffage.emetteur.TemperatureDistribution.moyenne:
			return "Moyenne / Radiateur à chaleur douce";
		case chauffage.emetteur.TemperatureDistribution.haute:
			return "Haute / Autres émetteurs";
	}
};

const readAnnee = (q: Query) => {
	if (q.annee_installation_emetteur < 1981) return "Avant 1981";
	else if (q.annee_installation_emetteur <= 2000) return "Entre 1981 et 2000";
	else return "Après 2000";
};

const TABLE = {
	"Chaudières à condensation": {
		"Basse / Plancher ou plafond basse température": {
			"Avant 1981": 32,
			"Entre 1981 et 2000": 24.5,
			"Après 2000": 24.5,
		},
		"Moyenne / Radiateur à chaleur douce": {
			"Avant 1981": 38,
			"Entre 1981 et 2000": 35,
			"Après 2000": 32,
		},
		"Haute / Autres émetteurs": {
			"Avant 1981": 38,
			"Entre 1981 et 2000": 35,
			"Après 2000": 35,
		},
	},
	"Chaudières basse température": {
		"Basse / Plancher ou plafond basse température": {
			"Avant 1981": 42.5,
			"Entre 1981 et 2000": 35,
			"Après 2000": 35,
		},
		"Moyenne / Radiateur à chaleur douce": {
			"Avant 1981": 48.5,
			"Entre 1981 et 2000": 45.5,
			"Après 2000": 42.5,
		},
		"Haute / Autres émetteurs": {
			"Avant 1981": 48.5,
			"Entre 1981 et 2000": 45.5,
			"Après 2000": 45.5,
		},
	},
	"Chaudières standard jusqu'en 1990": {
		"Basse / Plancher ou plafond basse température": {
			"Avant 1981": 53,
			"Entre 1981 et 2000": 50,
			"Après 2000": 50,
		},
		"Moyenne / Radiateur à chaleur douce": {
			"Avant 1981": 59,
			"Entre 1981 et 2000": 56,
			"Après 2000": 53,
		},
		"Haute / Autres émetteurs": {
			"Avant 1981": 59,
			"Entre 1981 et 2000": 56,
			"Après 2000": 56,
		},
	},
	"Chaudières standard depuis 1991": {
		"Basse / Plancher ou plafond basse température": {
			"Avant 1981": 49.5,
			"Entre 1981 et 2000": 45,
			"Après 2000": 45,
		},
		"Moyenne / Radiateur à chaleur douce": {
			"Avant 1981": 55.5,
			"Entre 1981 et 2000": 52.5,
			"Après 2000": 49.5,
		},
		"Haute / Autres émetteurs": {
			"Avant 1981": 55.5,
			"Entre 1981 et 2000": 52.5,
			"Après 2000": 52.5,
		},
	},
};

export default tfonc30;
