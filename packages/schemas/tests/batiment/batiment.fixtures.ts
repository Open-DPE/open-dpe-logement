import { APPARTEMENT } from "./appartement.fixtures.js";

import type {
	Batiment,
	BatimentPerformance,
	Maison,
	Immeuble,
	Adresse,
} from "../../src/batiment/types.js";

export const ADRESSE: Adresse = {
	ban_id: null,
	nom: "1 rue de la Paix",
	code_postal: "75001",
	code_insee: "75056",
	commune: "Paris",
};

export const MAISON: Maison = {
	type: "maison",
	annee_construction: 1990,
	annee_renovation: null,
	altitude: 100,
	logements: 1,
	surface_habitable: 120,
	hauteur_sous_plafond: 2.5,
	materiaux_anciens: false,
	rnb_id: null,
	adresse: ADRESSE,
	appartements_visites: [],
};

export const IMMEUBLE: Immeuble = {
	type: "immeuble",
	annee_construction: 1990,
	annee_renovation: null,
	altitude: 100,
	logements: 3,
	surface_habitable: 120,
	hauteur_sous_plafond: 2.5,
	materiaux_anciens: false,
	rnb_id: null,
	adresse: ADRESSE,
	appartements_visites: [APPARTEMENT],
};

export const withPerformance = (value: Batiment): BatimentPerformance => ({
	...value,
	data: {
		ratio_proratisation: 1,
		sh: 100,
		sh_moyenne: 100,
		hsp: 2.5,
	},
});
