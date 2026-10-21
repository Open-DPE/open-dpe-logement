import type {
	Masque,
	MasqueLointainHomogene,
	MasqueLointainNonHomogene,
	MasquePerformance,
	MasqueProcheBalconOuAuvent,
	MasqueProcheFondBalconOuLoggias,
	MasqueProcheParoiLaterale,
} from "../../src/enveloppe/masque/types.js";

export const MASQUE_LOINTAIN_HOMOGENE: MasqueLointainHomogene = {
	id: "00000000-0000-4000-8000-000000000501",
	description: "Masque lointain homogène",
	type: "homogene",
	hauteur: 20,
	profondeur: null,
	secteur: null,
};

export const MASQUE_LOINTAIN_NON_HOMOGENE: MasqueLointainNonHomogene = {
	id: "00000000-0000-4000-8000-000000000502",
	description: "Masque lointain non homogène",
	type: "non_homogene",
	hauteur: 30,
	profondeur: null,
	secteur: "central",
};

export const MASQUE_PROCHE_PAROI_LATERALE: MasqueProcheParoiLaterale = {
	id: "00000000-0000-4000-8000-000000000503",
	description: "Paroi latérale",
	type: "paroi_laterale_sans_obstacle_au_sud",
	hauteur: null,
	profondeur: null,
	secteur: null,
};

export const MASQUE_PROCHE_FOND_BALCON_OU_LOGGIAS: MasqueProcheFondBalconOuLoggias =
	{
		id: "00000000-0000-4000-8000-000000000504",
		description: "Fond de balcon",
		type: "fond_balcon",
		hauteur: null,
		profondeur: 1.5,
		secteur: null,
	};

export const MASQUE_PROCHE_BALCON_OU_AUVENT: MasqueProcheBalconOuAuvent = {
	id: "00000000-0000-4000-8000-000000000505",
	description: "Auvent",
	type: "balcon_ou_auvent",
	hauteur: null,
	profondeur: 1,
	secteur: null,
};

export const withPerformance = (value: Masque): MasquePerformance => ({
	...value,
	data: { fe1: 0.9, fe2: null, omb: null },
});
