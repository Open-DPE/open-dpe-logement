import type {
	Systeme,
	SystemePerformance,
} from "../../src/ecs/systeme/types.js";

import {
	CHAUFFE_EAU_ELECTRIQUE,
	CHAUDIERE_COMBUSTION,
} from "./generateur.fixtures.js";

/**
 * Système relié au ballon électrique (CHAUFFE_EAU_ELECTRIQUE), sans stockage
 * séparé.
 */
export const SYSTEME: Systeme = {
	id: "ec500000-0000-4000-8000-000000000301",
	description: "Système ballon électrique",
	generateur_id: CHAUFFE_EAU_ELECTRIQUE.id,
	reseau: {
		alimentation_contigue: true,
		niveaux_desservis: 1,
		isolation: null,
		bouclage: null,
	},
	stockage: null,
};

/**
 * Système relié à la chaudière gaz (CHAUDIERE_COMBUSTION), avec ballon de
 * stockage et réseau bouclé.
 */
export const SYSTEME_STOCKAGE: Systeme = {
	id: "ec500000-0000-4000-8000-000000000302",
	description: "Système chaudière avec ballon de stockage",
	generateur_id: CHAUDIERE_COMBUSTION.id,
	reseau: {
		alimentation_contigue: false,
		niveaux_desservis: 3,
		isolation: true,
		bouclage: "boucle",
	},
	stockage: {
		volume: 200,
		volume_chauffe: true,
	},
};

export const withPerformance = (value: Systeme): SystemePerformance => ({
	...value,
	data: {
		consommations: [],
		cecs: 1000,
		caux: 10,
		caux_gen: 5,
		caux_dist: 5,
		rdim: 1,
		qgw: 300,
		qgw_rec: 0,
		qdw: 100,
		qdw_ind_vc: 50,
		qdw_col_vc: 25,
		qdw_col_hvc: 25,
		qcirb: 0,
		qtrac: 0,
		iecs: 1.2,
		rd: 0.9,
		rs: null,
		rg: null,
		rgs: null,
	},
});
