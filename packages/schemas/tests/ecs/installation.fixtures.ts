import type {
	Installation,
	InstallationPerformance,
	SolaireThermique,
} from "../../src/ecs/installation/types.js";

import {
	SYSTEME,
	SYSTEME_STOCKAGE,
	withPerformance as withSystemePerformance,
} from "./systeme.fixtures.js";

export const SOLAIRE_THERMIQUE: SolaireThermique = {
	usage: "ecs",
	annee_installation: 2010,
	fecs: 0.5,
};

/** Installation sans solaire thermique, un seul système (SYSTEME). */
export const INSTALLATION: Installation = {
	id: "ec500000-0000-4000-8000-000000000401",
	description: "Installation ECS individuelle",
	surface: 120,
	systemes: [SYSTEME],
	solaire_thermique: null,
};

/**
 * Installation avec solaire thermique et deux systèmes (SYSTEME,
 * SYSTEME_STOCKAGE).
 */
export const INSTALLATION_SOLAIRE: Installation = {
	id: "ec500000-0000-4000-8000-000000000402",
	description: "Installation ECS avec appoint solaire",
	surface: 120,
	systemes: [SYSTEME, SYSTEME_STOCKAGE],
	solaire_thermique: SOLAIRE_THERMIQUE,
};

export const withPerformance = (
	value: Installation,
): InstallationPerformance => ({
	...value,
	systemes: value.systemes.map(withSystemePerformance),
	data: {
		consommations: [],
		becs: 2000,
		rdim: 1,
		fecs: 0,
		qdw: 100,
		qdw_ind_vc: 50,
		qdw_col_vc: 25,
		qdw_col_hvc: 25,
	},
});
