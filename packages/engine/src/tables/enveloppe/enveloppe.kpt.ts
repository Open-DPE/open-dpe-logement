import { enveloppe } from "@open-dpe-logement/schemas";
import { defineTable } from "../table.js";

const kpt = defineTable({
	titre: "Valeur des ponts thermiques",
	reference: {
		texte: "Méthode 3CL-DPE 2021",
		section: "3.4 Calcul des déperditions par les ponts thermiques",
	},
	get: (q: Query): number => {
		switch (q.type_liaison) {
			case enveloppe.pontThermique.TypePontThermique.plancher_bas_mur:
				return TABLE["Plancher bas / mur"][readIsolationMur(q)][
					readIsolationPlancher(q)
				];
			case enveloppe.pontThermique.TypePontThermique.plancher_haut_mur:
				return TABLE["Plancher haut / mur"][readIsolationMur(q)][
					readIsolationPlancher(q)
				];
			case enveloppe.pontThermique.TypePontThermique.refend_mur:
				return TABLE["Refend / mur"][readIsolationMur(q)];
			case enveloppe.pontThermique.TypePontThermique.plancher_intermediaire_mur:
				return TABLE["Plancher intermédiaire / mur"][readIsolationMur(q)];
			case enveloppe.pontThermique.TypePontThermique.baie_mur:
			case enveloppe.pontThermique.TypePontThermique.porte_mur:
				return TABLE["Menuiserie / mur"][readIsolationMurMenuiserie(q)][
					readTypePose(q)
				][q.largeur_dormant];
		}
	},
});

type Query =
	| KptPlancherBasMurQuery
	| KptPlancherHautMurQuery
	| KptRefendMurQuery
	| KptPlancherIntermediaireMurQuery
	| KptMenuiserieMurQuery;

type KptPlancherBasMurQuery = {
	type_liaison: typeof enveloppe.pontThermique.TypePontThermique.plancher_bas_mur;
	isolation_mur: enveloppe.paroi.TypeIsolation | false;
	isolation_plancher: enveloppe.paroi.TypeIsolation | false;
};

type KptPlancherHautMurQuery = {
	type_liaison: typeof enveloppe.pontThermique.TypePontThermique.plancher_haut_mur;
	isolation_mur: enveloppe.paroi.TypeIsolation | false;
	isolation_plancher: enveloppe.paroi.TypeIsolation | false;
};

type KptRefendMurQuery = {
	type_liaison: typeof enveloppe.pontThermique.TypePontThermique.refend_mur;
	isolation_mur: enveloppe.paroi.TypeIsolation | false;
};

type KptPlancherIntermediaireMurQuery = {
	type_liaison: typeof enveloppe.pontThermique.TypePontThermique.plancher_intermediaire_mur;
	isolation_mur: enveloppe.paroi.TypeIsolation | false;
};

type KptMenuiserieMurQuery = {
	type_liaison:
		| typeof enveloppe.pontThermique.TypePontThermique.baie_mur
		| typeof enveloppe.pontThermique.TypePontThermique.porte_mur;

	isolation_mur: enveloppe.paroi.TypeIsolation | false;
	type_pose: enveloppe.paroi.TypePose;
	largeur_dormant: 5 | 10;
	retour_isolant: boolean;
};

const readIsolationMur = (q: Query) => {
	switch (q.isolation_mur) {
		case enveloppe.paroi.TypeIsolation.iti:
			return "ITI";
		case enveloppe.paroi.TypeIsolation.ite:
			return "ITE";
		case enveloppe.paroi.TypeIsolation.itr:
			return "ITR";
		case enveloppe.paroi.TypeIsolation.itr_iti_ite:
		case enveloppe.paroi.TypeIsolation.iti_ite:
			return "ITI + ITE";
		case enveloppe.paroi.TypeIsolation.itr_iti:
			return "ITI + ITR";
		case enveloppe.paroi.TypeIsolation.itr_ite:
			return "ITE + ITR";
		case false:
			return "Non isolé";
	}
};

const readIsolationMurMenuiserie = (q: KptMenuiserieMurQuery) => {
	switch (q.isolation_mur) {
		case enveloppe.paroi.TypeIsolation.iti:
			return q.retour_isolant
				? "ITI avec retour d'isolant"
				: "ITI sans retour d'isolant";
		case enveloppe.paroi.TypeIsolation.ite:
			return q.retour_isolant
				? "ITE avec retour d'isolant"
				: "ITE sans retour d'isolant";
		case enveloppe.paroi.TypeIsolation.itr:
			return "ITR";
		case enveloppe.paroi.TypeIsolation.itr_iti_ite:
		case enveloppe.paroi.TypeIsolation.iti_ite:
			return q.retour_isolant
				? "ITI + ITE avec retour d'isolant"
				: "ITI + ITE sans retour d'isolant";
		case enveloppe.paroi.TypeIsolation.itr_iti:
			return q.retour_isolant
				? "ITI + ITR avec retour d'isolant"
				: "ITI + ITR sans retour d'isolant";
		case enveloppe.paroi.TypeIsolation.itr_ite:
			return q.retour_isolant
				? "ITE + ITR avec retour d'isolant"
				: "ITE + ITR sans retour d'isolant";
		case false:
			return "Non isolé";
	}
};

const readIsolationPlancher = (
	q: KptPlancherBasMurQuery | KptPlancherHautMurQuery,
) => {
	switch (q.isolation_plancher) {
		case enveloppe.paroi.TypeIsolation.iti:
			return "ITI";
		case enveloppe.paroi.TypeIsolation.ite:
		case enveloppe.paroi.TypeIsolation.itr:
		case enveloppe.paroi.TypeIsolation.itr_iti:
		case enveloppe.paroi.TypeIsolation.itr_ite:
			return "ITE";
		case enveloppe.paroi.TypeIsolation.itr_iti_ite:
		case enveloppe.paroi.TypeIsolation.iti_ite:
			return "ITI + ITE";
		case false:
			return "Non isolé";
	}
};

const readTypePose = (q: KptMenuiserieMurQuery) => {
	switch (q.type_pose) {
		case enveloppe.paroi.TypePose.nu_exterieur:
			return "Au nu extérieur";
		case enveloppe.paroi.TypePose.nu_interieur:
			return "Au nu intérieur";
		case enveloppe.paroi.TypePose.tunnel:
			return "Tunnel";
	}
};

const TABLE = {
	"Plancher bas / mur": {
		"Non isolé": {
			"Non isolé": 0.39,
			ITI: 0.47,
			ITE: 0.8,
			"ITI + ITE": 0.47,
		},
		ITI: {
			"Non isolé": 0.31,
			ITI: 0.08,
			ITE: 0.71,
			"ITI + ITE": 0.08,
		},
		ITE: {
			"Non isolé": 0.49,
			ITI: 0.48,
			ITE: 0.64,
			"ITI + ITE": 0.48,
		},
		ITR: {
			"Non isolé": 0.35,
			ITI: 0.1,
			ITE: 0.45,
			"ITI + ITE": 0.1,
		},
		"ITI + ITE": {
			"Non isolé": 0.31,
			ITI: 0.08,
			ITE: 0.45,
			"ITI + ITE": 0.08,
		},
		"ITI + ITR": {
			"Non isolé": 0.31,
			ITI: 0.08,
			ITE: 0.45,
			"ITI + ITE": 0.08,
		},
		"ITE + ITR": {
			"Non isolé": 0.35,
			ITI: 0.1,
			ITE: 0.45,
			"ITI + ITE": 0.1,
		},
	},
	"Plancher haut / mur": {
		"Non isolé": {
			"Non isolé": 0.3,
			ITI: 0.83,
			ITE: 0.4,
			"ITI + ITE": 0.4,
		},
		ITI: {
			"Non isolé": 0.27,
			ITI: 0.07,
			ITE: 0.75,
			"ITI + ITE": 0.07,
		},
		ITE: {
			"Non isolé": 0.55,
			ITI: 0.76,
			ITE: 0.58,
			"ITI + ITE": 0.58,
		},
		ITR: {
			"Non isolé": 0.4,
			ITI: 0.3,
			ITE: 0.48,
			"ITI + ITE": 0.3,
		},
		"ITI + ITE": {
			"Non isolé": 0.27,
			ITI: 0.07,
			ITE: 0.58,
			"ITI + ITE": 0.07,
		},
		"ITI + ITR": {
			"Non isolé": 0.27,
			ITI: 0.07,
			ITE: 0.48,
			"ITI + ITE": 0.07,
		},
		"ITE + ITR": {
			"Non isolé": 0.4,
			ITI: 0.3,
			ITE: 0.48,
			"ITI + ITE": 0.3,
		},
	},
	"Plancher intermédiaire / mur": {
		"Non isolé": 0.86,
		ITI: 0.92,
		ITE: 0.13,
		ITR: 0.24,
		"ITI + ITE": 0.13,
		"ITI + ITR": 0.24,
		"ITE + ITR": 0.13,
	},
	"Refend / mur": {
		"Non isolé": 0.73,
		ITI: 0.82,
		ITE: 0.13,
		ITR: 0.2,
		"ITI + ITE": 0.13,
		"ITI + ITR": 0.2,
		"ITE + ITR": 0.13,
	},
	"Menuiserie / mur": {
		"Non isolé": {
			"Au nu extérieur": {
				5: 0.43,
				10: 0.29,
			},
			"Au nu intérieur": {
				5: 0.38,
				10: 0.25,
			},
			Tunnel: {
				5: 0.31,
				10: 0.19,
			},
		},
		"ITI avec retour d'isolant": {
			"Au nu extérieur": {
				5: 0.22,
				10: 0.18,
			},
			"Au nu intérieur": {
				5: 0,
				10: 0,
			},
			Tunnel: {
				5: 0.16,
				10: 0.13,
			},
		},
		"ITI sans retour d'isolant": {
			"Au nu extérieur": {
				5: 0.43,
				10: 0.29,
			},
			"Au nu intérieur": {
				5: 0,
				10: 0,
			},
			Tunnel: {
				5: 0.31,
				10: 0.19,
			},
		},
		"ITE avec retour d'isolant": {
			"Au nu extérieur": {
				5: 0,
				10: 0,
			},
			"Au nu intérieur": {
				5: 0.25,
				10: 0.2,
			},
			Tunnel: {
				5: 0.19,
				10: 0.15,
			},
		},
		"ITE sans retour d'isolant": {
			"Au nu extérieur": {
				5: 0,
				10: 0,
			},
			"Au nu intérieur": {
				5: 0.9,
				10: 0.8,
			},
			Tunnel: {
				5: 0.45,
				10: 0.4,
			},
		},
		ITR: {
			"Au nu extérieur": {
				5: 0.2,
				10: 0.2,
			},
			"Au nu intérieur": {
				5: 0.2,
				10: 0.2,
			},
			Tunnel: {
				5: 0.2,
				10: 0.2,
			},
		},
		"ITI + ITE avec retour d'isolant": {
			"Au nu extérieur": {
				5: 0,
				10: 0,
			},
			"Au nu intérieur": {
				5: 0,
				10: 0,
			},
			Tunnel: {
				5: 0.16,
				10: 0.13,
			},
		},
		"ITI + ITE sans retour d'isolant": {
			"Au nu extérieur": {
				5: 0,
				10: 0,
			},
			"Au nu intérieur": {
				5: 0,
				10: 0,
			},
			Tunnel: {
				5: 0.31,
				10: 0.19,
			},
		},
		"ITI + ITR avec retour d'isolant": {
			"Au nu extérieur": {
				5: 0.2,
				10: 0.18,
			},
			"Au nu intérieur": {
				5: 0,
				10: 0,
			},
			Tunnel: {
				5: 0.16,
				10: 0.13,
			},
		},
		"ITI + ITR sans retour d'isolant": {
			"Au nu extérieur": {
				5: 0.2,
				10: 0.2,
			},
			"Au nu intérieur": {
				5: 0,
				10: 0,
			},
			Tunnel: {
				5: 0.2,
				10: 0.19,
			},
		},
		"ITE + ITR avec retour d'isolant": {
			"Au nu extérieur": {
				5: 0,
				10: 0,
			},
			"Au nu intérieur": {
				5: 0.2,
				10: 0.2,
			},
			Tunnel: {
				5: 0.19,
				10: 0.15,
			},
		},
		"ITE + ITR sans retour d'isolant": {
			"Au nu extérieur": {
				5: 0,
				10: 0,
			},
			"Au nu intérieur": {
				5: 0.2,
				10: 0.2,
			},
			Tunnel: {
				5: 0.2,
				10: 0.2,
			},
		},
	},
};

export default kpt;
