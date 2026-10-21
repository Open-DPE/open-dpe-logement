import type {
	PlancherBas,
	PlancherBasPerformance,
	PositionAutres,
	PositionTerrePlein,
} from "../../src/enveloppe/plancher-bas/types.js";

import { LOCAL_NON_CHAUFFE_ID } from "./local-non-chauffe.fixtures.js";
import { ISOLATION_CONNUE, SANS_ISOLATION } from "./common.fixtures.js";

export const PLANCHER_BAS_ID = "00000000-0000-4000-8000-000000000301";
export const PLANCHER_BAS_LNC_ID = "00000000-0000-4000-8000-000000000302";

export const POSITION_TERRE_PLEIN: PositionTerrePlein = {
	surface: 100,
	mitoyennete: "terre_plein",
	local_non_chauffe_id: null,
	surface_ue: 100,
	perimetre_ue: 40,
};

export const POSITION_AUTRES: PositionAutres = {
	surface: 20,
	mitoyennete: "local_non_chauffe",
	local_non_chauffe_id: LOCAL_NON_CHAUFFE_ID,
	surface_ue: null,
	perimetre_ue: null,
};

/** Plancher bas sur terre-plein, isolé. */
export const PLANCHER_BAS: PlancherBas = {
	id: PLANCHER_BAS_ID,
	description: "Dalle sur terre-plein",
	type: "dalle_beton",
	inertie: "lourde",
	annee_construction: 1990,
	annee_renovation: 2010,
	u0: null,
	u: null,
	position: POSITION_TERRE_PLEIN,
	isolation: ISOLATION_CONNUE,
};

/** Plancher bas sur local non chauffé, non isolé. */
export const PLANCHER_BAS_LNC: PlancherBas = {
	id: PLANCHER_BAS_LNC_ID,
	description: "Plancher sur garage",
	type: null,
	inertie: null,
	annee_construction: null,
	annee_renovation: null,
	u0: null,
	u: null,
	position: POSITION_AUTRES,
	isolation: SANS_ISOLATION,
};

export const withPerformance = (
	value: PlancherBas,
): PlancherBasPerformance => ({
	...value,
	data: {
		sdep: 100,
		b: 1,
		dp: 30,
		u: 0.3,
		uint: 0.3,
		u0: 2,
		aiu: null,
		isolation_aiu: null,
	},
});
