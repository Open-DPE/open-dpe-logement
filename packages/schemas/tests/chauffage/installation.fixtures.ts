import type {
	Installation,
	InstallationPerformance,
	SolaireThermique,
} from "../../src/chauffage/installation/types.js";

import {
	SYSTEME_CENTRAL_HYDRAULIQUE,
	SYSTEME_DIVISE,
	withPerformance as withSystemePerformance,
} from "./systeme.fixtures.js";

/** Identifiants des installations de chauffage (suffixe ...0004xx). */
export const INSTALLATION_IDS = {
	principale: "c4a0f000-0000-4000-8000-000000000401",
} as const;

export const SOLAIRE_THERMIQUE: SolaireThermique = {
	usage: "chauffage_ecs",
	annee_installation: 2015,
	fch: 0.3,
};

/**
 * Installation principale : un système central hydraulique (chaudière gaz)
 * et un système divisé (panneaux rayonnants électriques).
 */
export const INSTALLATION: Installation = {
	id: INSTALLATION_IDS.principale,
	description: "Installation de chauffage principale",
	surface: 100,
	comptage_individuel: true,
	solaire_thermique: SOLAIRE_THERMIQUE,
	systemes: [SYSTEME_CENTRAL_HYDRAULIQUE, SYSTEME_DIVISE],
};

export const withPerformance = (
	value: Installation,
): InstallationPerformance => ({
	...value,
	systemes: value.systemes.map(withSystemePerformance),
	data: {
		consommations: [],
		bch: 5000,
		rdim: 1,
		pch: 1,
		fch: 0.3,
		effet_joule: false,
	},
});
