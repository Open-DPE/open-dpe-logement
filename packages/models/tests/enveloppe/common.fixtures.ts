import type {
	IsolationConnue,
	IsolationInconnue,
	PositionAutres,
	PositionLocalNonChauffe,
	SansIsolation,
	TypeIsolationInconnue,
} from "../../src/enveloppe/common/types.js";

import { LOCAL_NON_CHAUFFE_ID } from "./local-non-chauffe.fixtures.js";

// ---------------------------------------------------------------------------
// Position
// ---------------------------------------------------------------------------

export const POSITION_EXTERIEUR: PositionAutres = {
	surface: 20,
	mitoyennete: "exterieur",
	local_non_chauffe_id: null,
};

export const POSITION_LOCAL_NON_CHAUFFE: PositionLocalNonChauffe = {
	surface: 10,
	mitoyennete: "local_non_chauffe",
	local_non_chauffe_id: LOCAL_NON_CHAUFFE_ID,
};

// ---------------------------------------------------------------------------
// Isolation
// ---------------------------------------------------------------------------

export const SANS_ISOLATION: SansIsolation = {
	etat: false,
	type: null,
	annee_installation: null,
	epaisseur: null,
	resistance_thermique: null,
};

export const ISOLATION_INCONNUE: IsolationInconnue = {
	etat: null,
	type: null,
	annee_installation: null,
	epaisseur: null,
	resistance_thermique: null,
};

export const TYPE_ISOLATION_INCONNUE: TypeIsolationInconnue = {
	etat: true,
	type: null,
	annee_installation: null,
	epaisseur: null,
	resistance_thermique: null,
};

export const ISOLATION_CONNUE: IsolationConnue = {
	etat: true,
	type: "ite",
	annee_installation: 2010,
	epaisseur: 10,
	resistance_thermique: null,
};
