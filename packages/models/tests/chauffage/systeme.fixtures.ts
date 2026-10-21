import type {
	Systeme,
	SystemeCentral,
	SystemeDivise,
	SystemePerformance,
	ReseauHydraulique,
	ReseauAeraulique,
} from "../../src/chauffage/systeme/types.js";

import { EMETTEUR_IDS } from "./emetteur.fixtures.js";
import { GENERATEUR_IDS } from "./generateur.fixtures.js";

/** Identifiants des systèmes de chauffage (suffixe ...0003xx). */
export const SYSTEME_IDS = {
	central_hydraulique: "c4a0f000-0000-4000-8000-000000000301",
	central_aeraulique: "c4a0f000-0000-4000-8000-000000000302",
	divise: "c4a0f000-0000-4000-8000-000000000303",
} as const;

/** Réseau hydraulique desservant l'émetteur `EMETTEUR_IDS.radiateur`. */
export const RESEAU_HYDRAULIQUE: ReseauHydraulique = {
	type_distribution: "hydraulique",
	temperature_distribution: "basse",
	fluide_frigorigene: false,
	circulateur_externe: false,
	niveaux_desservis: 1,
	isolation: true,
	emissions: [{ emetteur_id: EMETTEUR_IDS.radiateur }],
};

export const RESEAU_AERAULIQUE: ReseauAeraulique = {
	type_distribution: "aeraulique",
	temperature_distribution: null,
	fluide_frigorigene: false,
	circulateur_externe: null,
	niveaux_desservis: 1,
	isolation: null,
	// `z.literal([])` (src/chauffage/systeme/types.ts:63) infère `never` : cast nécessaire.
	emissions: [] as never,
};

/** Système central hydraulique alimenté par `CHAUDIERE_COMBUSTION`. */
export const SYSTEME_CENTRAL_HYDRAULIQUE: SystemeCentral = {
	id: SYSTEME_IDS.central_hydraulique,
	description: "Chauffage central par radiateurs",
	type: "central",
	regulation: true,
	programmation: "central_avec_minimum_temperature",
	generateur_id: GENERATEUR_IDS.chaudiere_combustion,
	reseau: RESEAU_HYDRAULIQUE,
};

/** Système central aéraulique alimenté par `GENERATEUR_AIR_CHAUD_COMBUSTION`. */
export const SYSTEME_CENTRAL_AERAULIQUE: SystemeCentral = {
	id: SYSTEME_IDS.central_aeraulique,
	description: "Chauffage central par air soufflé",
	type: "central",
	regulation: false,
	programmation: "absent",
	generateur_id: GENERATEUR_IDS.generateur_air_chaud_combustion,
	reseau: RESEAU_AERAULIQUE,
};

/** Système divisé alimenté par `EMETTEUR_ELECTRIQUE`. */
export const SYSTEME_DIVISE: SystemeDivise = {
	id: SYSTEME_IDS.divise,
	description: "Panneaux rayonnants",
	type: "divise",
	regulation: true,
	programmation: "terminal_avec_minimum_temperature",
	generateur_id: GENERATEUR_IDS.emetteur_electrique,
	reseau: null,
};

export const withPerformance = (value: Systeme): SystemePerformance => ({
	...value,
	emissions: (value.reseau?.emissions ?? []).map((emission) => ({
		...emission,
		data: {
			type: "radiateur",
			int: 0.9,
			i0: 0.9,
			ich: 1.1,
			ich1: 1.1,
			ich2: null,
			re: 0.95,
			rr: 0.9,
			scop: null,
			tfonc30: null,
			tfonc100: null,
		},
	})),
	data: {
		consommations: [],
		cch: 1000,
		cch1: 1000,
		cch2: 0,
		caux: 10,
		caux_dist: 5,
		caux_gen: 5,
		pch: 1,
		rdim: 1,
		fch: 0,
		int: 0.9,
		ich: 1.1,
		rd: 0.9,
		re: 0.95,
		rg: 0.95,
		rg1: 0.95,
		rg2: null,
		rr: 0.9,
		pcircem: 0,
		role: "base",
	},
});
