import type {
	Production,
	ProductionPerformance,
	ParUsage,
} from "../../src/production/types.js";
import {
	PANNEAU_PHOTOVOLTAIQUE,
	withPerformance as withPanneauPerformance,
} from "./panneau-photovoltaique.fixtures.js";

/** Logement sans production d'électricité. */
export const PRODUCTION_VIDE: Production = {
	panneaux_photovoltaiques: [],
};

/** Logement équipé de panneaux photovoltaïques. */
export const PRODUCTION: Production = {
	panneaux_photovoltaiques: [PANNEAU_PHOTOVOLTAIQUE],
};

// `z.record(Usage, ...)` sur une enum est exhaustif en Zod 4 : tous les usages sont requis.
const PAR_USAGE: ParUsage<number> = {
	chauffage: 100,
	refroidissement: 0,
	ecs: 50,
	eclairage: 20,
	auxiliaires_ventilation: 10,
	auxiliaires_distribution: 5,
	autres: 0,
};

export const PRODUCTION_PERFORMANCE: ProductionPerformance = {
	panneaux_photovoltaiques: PRODUCTION.panneaux_photovoltaiques.map(
		withPanneauPerformance,
	),
	data: {
		ppv: 3000,
		tap: 0.3,
		tcv: 0.5,
		tapl: 0.3,
		celec: PAR_USAGE,
		celec_ac: PAR_USAGE,
		tac: PAR_USAGE,
	},
};
