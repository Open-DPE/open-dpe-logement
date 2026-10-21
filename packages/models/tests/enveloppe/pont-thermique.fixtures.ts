import type {
	LiaisonBaieMur,
	LiaisonPlancherBasMur,
	LiaisonPlancherHautMur,
	LiaisonPlancherIntermediaireMur,
	LiaisonPorteMur,
	LiaisonRefendMur,
	PontThermique,
	PontThermiquePerformance,
} from "../../src/enveloppe/pont-thermique/types.js";

import { BAIE_ID } from "./baie.fixtures.js";
import { MUR_ID } from "./mur.fixtures.js";
import { PLANCHER_BAS_ID } from "./plancher-bas.fixtures.js";
import { PLANCHER_HAUT_ID } from "./plancher-haut.fixtures.js";
import { PORTE_ID } from "./porte.fixtures.js";

// ---------------------------------------------------------------------------
// Liaisons (une par variante)
// ---------------------------------------------------------------------------

export const LIAISON_PLANCHER_BAS_MUR: LiaisonPlancherBasMur = {
	type: "plancher_bas_mur",
	mur_id: MUR_ID,
	plancher_id: PLANCHER_BAS_ID,
	ouverture_id: null,
	pont_thermique_partiel: false,
};

export const LIAISON_PLANCHER_HAUT_MUR: LiaisonPlancherHautMur = {
	type: "plancher_haut_mur",
	mur_id: MUR_ID,
	plancher_id: PLANCHER_HAUT_ID,
	ouverture_id: null,
	pont_thermique_partiel: false,
};

export const LIAISON_BAIE_MUR: LiaisonBaieMur = {
	type: "baie_mur",
	mur_id: MUR_ID,
	plancher_id: null,
	ouverture_id: BAIE_ID,
	pont_thermique_partiel: false,
};

export const LIAISON_PORTE_MUR: LiaisonPorteMur = {
	type: "porte_mur",
	mur_id: MUR_ID,
	plancher_id: null,
	ouverture_id: PORTE_ID,
	pont_thermique_partiel: false,
};

export const LIAISON_REFEND_MUR: LiaisonRefendMur = {
	type: "refend_mur",
	mur_id: MUR_ID,
	plancher_id: null,
	ouverture_id: null,
	pont_thermique_partiel: true,
};

export const LIAISON_PLANCHER_INTERMEDIAIRE_MUR: LiaisonPlancherIntermediaireMur =
	{
		type: "plancher_intermediaire_mur",
		mur_id: MUR_ID,
		plancher_id: null,
		ouverture_id: null,
		pont_thermique_partiel: false,
	};

// ---------------------------------------------------------------------------
// Ponts thermiques (un par variante de liaison)
// ---------------------------------------------------------------------------

const pontThermique = (
	id: string,
	liaison: PontThermique["liaison"],
): PontThermique => ({
	id,
	description: `Pont thermique ${liaison.type}`,
	longueur: 10,
	kpt: null,
	liaison,
});

export const PONT_THERMIQUE_PLANCHER_BAS_MUR = pontThermique(
	"00000000-0000-4000-8000-000000000801",
	LIAISON_PLANCHER_BAS_MUR,
);
export const PONT_THERMIQUE_PLANCHER_HAUT_MUR = pontThermique(
	"00000000-0000-4000-8000-000000000802",
	LIAISON_PLANCHER_HAUT_MUR,
);
export const PONT_THERMIQUE_BAIE_MUR = pontThermique(
	"00000000-0000-4000-8000-000000000803",
	LIAISON_BAIE_MUR,
);
export const PONT_THERMIQUE_PORTE_MUR = pontThermique(
	"00000000-0000-4000-8000-000000000804",
	LIAISON_PORTE_MUR,
);
export const PONT_THERMIQUE_REFEND_MUR = pontThermique(
	"00000000-0000-4000-8000-000000000805",
	LIAISON_REFEND_MUR,
);
export const PONT_THERMIQUE_PLANCHER_INTERMEDIAIRE_MUR = pontThermique(
	"00000000-0000-4000-8000-000000000806",
	LIAISON_PLANCHER_INTERMEDIAIRE_MUR,
);

export const PONTS_THERMIQUES: PontThermique[] = [
	PONT_THERMIQUE_PLANCHER_BAS_MUR,
	PONT_THERMIQUE_PLANCHER_HAUT_MUR,
	PONT_THERMIQUE_BAIE_MUR,
	PONT_THERMIQUE_PORTE_MUR,
	PONT_THERMIQUE_REFEND_MUR,
	PONT_THERMIQUE_PLANCHER_INTERMEDIAIRE_MUR,
];

export const withPerformance = (
	value: PontThermique,
): PontThermiquePerformance => ({
	...value,
	data: { pt: 5, c: 0.5, kpt: 0.5 },
});
