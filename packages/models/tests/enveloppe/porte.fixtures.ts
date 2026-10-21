import type {
	Porte,
	PortePerformance,
} from "../../src/enveloppe/porte/types.js";

import {
	POSITION_EXTERIEUR,
	POSITION_LOCAL_NON_CHAUFFE,
} from "./common.fixtures.js";
import { MUR_ID, MUR_LNC_ID } from "./mur.fixtures.js";

export const PORTE_ID = "00000000-0000-4000-8000-000000000701";
export const PORTE_LNC_ID = "00000000-0000-4000-8000-000000000702";

/** Porte d'entrée vitrée sur extérieur. */
export const PORTE: Porte = {
	id: PORTE_ID,
	description: "Porte d'entrée",
	isolation: true,
	materiau: "bois",
	annee_installation: 2010,
	u: null,
	position: {
		...POSITION_EXTERIEUR,
		surface: 2,
		paroi_id: MUR_ID,
		sas: false,
		type_pose: "nu_interieur",
	},
	menuiserie: { largeur_dormant: 5, joint: true, retour_isolation: null },
	vitrage: { surface: 0.5, type: "double_vitrage" },
};

/** Porte opaque donnant sur le local non chauffé. */
export const PORTE_LNC: Porte = {
	id: PORTE_LNC_ID,
	description: "Porte de service sur garage",
	isolation: null,
	materiau: null,
	annee_installation: null,
	u: null,
	position: {
		...POSITION_LOCAL_NON_CHAUFFE,
		surface: 2,
		paroi_id: MUR_LNC_ID,
		sas: false,
		type_pose: "tunnel",
	},
	menuiserie: { largeur_dormant: null, joint: null, retour_isolation: null },
	vitrage: null,
};

export const withPerformance = (value: Porte): PortePerformance => ({
	...value,
	data: {
		sdep: 2,
		b: 1,
		u: 3.5,
		dp: 7,
		aiu: null,
		isolation_aiu: null,
	},
});
