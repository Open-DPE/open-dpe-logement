import type {
	Composant,
	Mur,
	MurPerformance,
} from "../../src/enveloppe/mur/types.js";

import {
	ISOLATION_CONNUE,
	POSITION_EXTERIEUR,
	POSITION_LOCAL_NON_CHAUFFE,
	SANS_ISOLATION,
} from "./common.fixtures.js";

export const MUR_ID = "00000000-0000-4000-8000-000000000201";
export const MUR_LNC_ID = "00000000-0000-4000-8000-000000000202";

export const COMPOSANT: Composant = {
	materiau: "bloc_beton_creux",
	epaisseur: 20,
	materiau_ancien: false,
	u0: null,
};

/** Mur sur extérieur, isolé (isolation connue). */
export const MUR: Mur = {
	id: MUR_ID,
	description: "Mur extérieur nord",
	composants: [COMPOSANT],
	doublage: "sans_doublage",
	enduit_isolant: false,
	inertie: "lourde",
	annee_construction: 1990,
	annee_renovation: 2010,
	u0: null,
	u: null,
	position: POSITION_EXTERIEUR,
	isolation: ISOLATION_CONNUE,
};

/** Mur sur local non chauffé, non isolé. */
export const MUR_LNC: Mur = {
	id: MUR_LNC_ID,
	description: "Mur sur garage",
	composants: [COMPOSANT],
	doublage: null,
	enduit_isolant: null,
	inertie: null,
	annee_construction: null,
	annee_renovation: null,
	u0: null,
	u: null,
	position: POSITION_LOCAL_NON_CHAUFFE,
	isolation: SANS_ISOLATION,
};

export const withPerformance = (value: Mur): MurPerformance => ({
	...value,
	composants: value.composants.map((composant) => ({
		...composant,
		data: { u0: 2.5 },
	})),
	data: {
		sdep: 20,
		b: 1,
		dp: 10,
		u: 0.5,
		u0: 2.5,
		aiu: null,
		isolation_aiu: null,
	},
});
