import type {
	Baie,
	BaieBriqueVerre,
	BaieFenetreOuPorteFenetre,
	BaiePerformance,
	BaiePolycarbonate,
	Menuiserie,
	PositionHorizontale,
	PositionVerticale,
	VitrageBriqueVerre,
	VitrageComplexe,
	VitrageInconnu,
	VitragePolycarbonate,
	VitrageSimple,
} from "../../src/enveloppe/baie/types.js";

import { LOCAL_NON_CHAUFFE_ID } from "./local-non-chauffe.fixtures.js";
import { MASQUE_LOINTAIN_HOMOGENE } from "./masque.fixtures.js";
import { MUR_ID, MUR_LNC_ID } from "./mur.fixtures.js";
import { PLANCHER_HAUT_ID } from "./plancher-haut.fixtures.js";

export const BAIE_ID = "00000000-0000-4000-8000-000000000601";
export const BAIE_BRIQUE_VERRE_ID = "00000000-0000-4000-8000-000000000602";
export const BAIE_POLYCARBONATE_ID = "00000000-0000-4000-8000-000000000603";
export const BAIE_LNC_ID = "00000000-0000-4000-8000-000000000604";

// ---------------------------------------------------------------------------
// Position
// ---------------------------------------------------------------------------

/** Position verticale sur un mur extérieur. */
export const POSITION_VERTICALE: PositionVerticale = {
	surface: 2,
	mitoyennete: "exterieur",
	local_non_chauffe_id: null,
	paroi_id: MUR_ID,
	baie_id: null,
	type_pose: "nu_interieur",
	inclinaison: 90,
	orientation: "sud",
	masques: [MASQUE_LOINTAIN_HOMOGENE],
};

/** Position horizontale sur un plancher haut (fenêtre de toit). */
export const POSITION_HORIZONTALE: PositionHorizontale = {
	surface: 1,
	mitoyennete: "exterieur",
	local_non_chauffe_id: null,
	paroi_id: PLANCHER_HAUT_ID,
	baie_id: null,
	type_pose: "nu_exterieur",
	inclinaison: 0,
	orientation: "horizontale",
	masques: [],
};

/** Position verticale sur un mur donnant sur local non chauffé. */
export const POSITION_LNC: PositionVerticale = {
	surface: 2,
	mitoyennete: "local_non_chauffe",
	local_non_chauffe_id: LOCAL_NON_CHAUFFE_ID,
	paroi_id: MUR_LNC_ID,
	baie_id: null,
	type_pose: "tunnel",
	inclinaison: 90,
	orientation: "nord",
	masques: [],
};

// ---------------------------------------------------------------------------
// Menuiserie / Vitrage
// ---------------------------------------------------------------------------

export const MENUISERIE: Menuiserie = {
	materiau: "pvc",
	largeur_dormant: 5,
	soubassement: false,
	joint: true,
	retour_isolation: null,
	rupteur_pont_thermique: null,
};

export const VITRAGE_SIMPLE: VitrageSimple = {
	type: "simple_vitrage",
	nature_lame: null,
	epaisseur_lame: null,
};

export const VITRAGE_COMPLEXE: VitrageComplexe = {
	type: "double_vitrage",
	nature_lame: "argon",
	epaisseur_lame: 16,
};

export const VITRAGE_BRIQUE_VERRE: VitrageBriqueVerre = {
	type: "brique_verre",
	nature_lame: null,
	epaisseur_lame: null,
};

export const VITRAGE_POLYCARBONATE: VitragePolycarbonate = {
	type: "polycarbonate",
	nature_lame: null,
	epaisseur_lame: null,
};

export const VITRAGE_INCONNU: VitrageInconnu = {
	type: null,
	nature_lame: null,
	epaisseur_lame: null,
};

// ---------------------------------------------------------------------------
// Baie
// ---------------------------------------------------------------------------

export const BAIE_FENETRE: BaieFenetreOuPorteFenetre = {
	id: BAIE_ID,
	description: "Fenêtre séjour",
	type: "fenetre_battante",
	protection_solaire: false,
	type_fermeture: "volets_roulants_aluminium",
	annee_installation: 2010,
	ug: null,
	uw: null,
	u: null,
	sw: null,
	position: POSITION_VERTICALE,
	menuiserie: MENUISERIE,
	vitrage: VITRAGE_COMPLEXE,
	survitrage: null,
};

export const BAIE_BRIQUE_VERRE: BaieBriqueVerre = {
	id: BAIE_BRIQUE_VERRE_ID,
	description: "Pavés de verre",
	type: "brique_verre_pleine",
	protection_solaire: false,
	type_fermeture: "sans_fermeture",
	annee_installation: null,
	ug: null,
	uw: null,
	u: null,
	sw: null,
	position: POSITION_VERTICALE,
	menuiserie: null,
	vitrage: VITRAGE_BRIQUE_VERRE,
	survitrage: null,
};

export const BAIE_POLYCARBONATE: BaiePolycarbonate = {
	id: BAIE_POLYCARBONATE_ID,
	description: "Lanterneau polycarbonate",
	type: "polycarbonate",
	protection_solaire: false,
	type_fermeture: "sans_fermeture",
	annee_installation: null,
	ug: null,
	uw: null,
	u: null,
	sw: null,
	position: POSITION_HORIZONTALE,
	menuiserie: null,
	vitrage: VITRAGE_POLYCARBONATE,
	survitrage: null,
};

/** Porte-fenêtre simple vitrage donnant sur le local non chauffé. */
export const BAIE_LNC: BaieFenetreOuPorteFenetre = {
	id: BAIE_LNC_ID,
	description: "Porte-fenêtre sur garage",
	type: "porte_fenetre_battante",
	protection_solaire: false,
	type_fermeture: "sans_fermeture",
	annee_installation: null,
	ug: null,
	uw: null,
	u: null,
	sw: null,
	position: POSITION_LNC,
	menuiserie: { ...MENUISERIE, materiau: "bois" },
	vitrage: VITRAGE_SIMPLE,
	survitrage: { type: "survitrage_simple", epaisseur_lame: 10 },
};

export const withPerformance = (value: Baie): BaiePerformance => ({
	...value,
	data: {
		sdep: 2,
		b: 1,
		dp: 5,
		u: 2.5,
		aiu: null,
		isolation_aiu: null,
		deltar: 0.08,
		uw: 2.6,
		uw1: 2.6,
		uw2: null,
		ug: 2.8,
		ug1: 2.8,
		ug2: null,
		sse: 1,
		t: 1,
		sw: 0.5,
		sw1: 0.5,
		sw2: null,
		fe: 1,
		fe1: 1,
		fe2: 1,
		omb: 0,
	},
});
