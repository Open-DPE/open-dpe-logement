import type {
	Refroidissement,
	RefroidissementPerformance,
} from "../../src/refroidissement/types.js";
import {
	CONSOMMATION_REFROIDISSEMENT,
	PAC,
	withPerformance as withGenerateurPerformance,
} from "./generateur.fixtures.js";
import {
	INSTALLATION,
	withPerformance as withInstallationPerformance,
} from "./installation.fixtures.js";

/** Logement sans système de refroidissement. */
export const REFROIDISSEMENT_VIDE: Refroidissement = {
	generateurs: [],
	installations: [],
};

/** Logement climatisé par une PAC air/air. */
export const REFROIDISSEMENT: Refroidissement = {
	generateurs: [PAC],
	installations: [INSTALLATION],
};

export const REFROIDISSEMENT_PERFORMANCE: RefroidissementPerformance = {
	generateurs: REFROIDISSEMENT.generateurs.map(withGenerateurPerformance),
	installations: REFROIDISSEMENT.installations.map(withInstallationPerformance),
	data: {
		consommations: [CONSOMMATION_REFROIDISSEMENT],
		caux: 0,
		bfr: 1200,
		as: 10,
		ai: 5,
		t: 26,
		cin: 0.5,
		ratio_couverture: 1,
		surface_thermique: 40,
	},
};
