import type {
	PlancherHaut,
	PlancherHautPerformance,
} from "../../src/enveloppe/plancher-haut/types.js";

import {
	ISOLATION_CONNUE,
	POSITION_EXTERIEUR,
	POSITION_LOCAL_NON_CHAUFFE,
	TYPE_ISOLATION_INCONNUE,
} from "./common.fixtures.js";

export const PLANCHER_HAUT_ID = "00000000-0000-4000-8000-000000000401";
export const PLANCHER_HAUT_LNC_ID = "00000000-0000-4000-8000-000000000402";

/** Toiture terrasse sur extérieur, isolée. */
export const PLANCHER_HAUT: PlancherHaut = {
	id: PLANCHER_HAUT_ID,
	description: "Toiture terrasse",
	configuration: "terrasse",
	type: "dalle_beton",
	inertie: "lourde",
	annee_construction: 1990,
	annee_renovation: 2010,
	u0: null,
	u: null,
	position: { ...POSITION_EXTERIEUR, surface: 80 },
	isolation: ISOLATION_CONNUE,
};

/** Plafond sur local non chauffé, isolation de type inconnu. */
export const PLANCHER_HAUT_LNC: PlancherHaut = {
	id: PLANCHER_HAUT_LNC_ID,
	description: "Plafond sous garage",
	configuration: "plancher",
	type: null,
	inertie: null,
	annee_construction: null,
	annee_renovation: null,
	u0: null,
	u: null,
	position: POSITION_LOCAL_NON_CHAUFFE,
	isolation: TYPE_ISOLATION_INCONNUE,
};

export const withPerformance = (
	value: PlancherHaut,
): PlancherHautPerformance => ({
	...value,
	data: {
		sdep: 80,
		b: 1,
		dp: 20,
		u: 0.25,
		u0: 2.5,
		aiu: null,
		isolation_aiu: null,
	},
});
