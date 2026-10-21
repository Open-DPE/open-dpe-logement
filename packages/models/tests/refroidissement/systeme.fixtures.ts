import type {
	Systeme,
	SystemePerformance,
} from "../../src/refroidissement/systeme/types.js";
import { CONSOMMATION_REFROIDISSEMENT, PAC } from "./generateur.fixtures.js";

/** Système rattaché au générateur PAC. */
export const SYSTEME: Systeme = {
	generateur_id: PAC.id,
};

export const withPerformance = (value: Systeme): SystemePerformance => ({
	...value,
	data: {
		consommations: [CONSOMMATION_REFROIDISSEMENT],
		cfr: 500,
		caux: 0,
		caux_dist: 0,
		rdim: 1,
	},
});
