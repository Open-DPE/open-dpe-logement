import type {
	Generateur,
	GenerateurPerformance,
	ChaudiereCombustion,
	ChaudiereElectrique,
	ChauffeEauGaz,
	ChauffeEauElectrique,
	ChauffeEauThermodynamique,
	PoeleBouilleur,
	PacSimple,
	PacHybride,
	ReseauChaleur,
	GenerateurCollectifInconnu,
} from "../../src/ecs/generateur/types.js";

/**
 * Fixtures de générateurs ECS : une par branche de l'union `Generateur`.
 *
 * Aucune référence externe : `generateur_mixte_id` et `reseau_chaleur_id`
 * sont à `null` (seul le réseau de chaleur porte un identifiant libre).
 *
 * UUID constants (préfixe `ec500000-...-0000000002xx`).
 */

export const CHAUDIERE_COMBUSTION: ChaudiereCombustion = {
	id: "ec500000-0000-4000-8000-000000000201",
	description: "Chaudière gaz à condensation",
	type: "chaudiere",
	energie: "gaz_naturel",
	bienergie: null,
	annee_installation: 2005,
	position: {
		generateur_collectif: false,
		generateur_multi_batiment: false,
		position_volume_chauffe: true,
		generateur_mixte_id: null,
		reseau_chaleur_id: null,
	},
	signaletique: {
		pn: 24,
		cop: null,
		volume_stockage: 0,
		ballon_vertical: null,
		label: null,
		mode_combustion: "condensation",
		ventouse: true,
		pveilleuse: null,
		qp0: null,
		rpn: null,
	},
};

export const CHAUDIERE_ELECTRIQUE: ChaudiereElectrique = {
	id: "ec500000-0000-4000-8000-000000000202",
	description: "Chaudière électrique",
	type: "chaudiere",
	energie: "electricite",
	bienergie: null,
	annee_installation: 2015,
	position: {
		generateur_collectif: false,
		generateur_multi_batiment: false,
		position_volume_chauffe: true,
		generateur_mixte_id: null,
		reseau_chaleur_id: null,
	},
	signaletique: {
		pn: 18,
		cop: null,
		volume_stockage: 0,
		ballon_vertical: null,
		label: null,
		mode_combustion: null,
		ventouse: null,
		pveilleuse: null,
		qp0: null,
		rpn: null,
	},
};

export const CHAUFFE_EAU_GAZ: ChauffeEauGaz = {
	id: "ec500000-0000-4000-8000-000000000203",
	description: "Chauffe-eau gaz",
	type: "chauffe_eau",
	energie: "gaz_naturel",
	bienergie: null,
	annee_installation: 2018,
	position: {
		generateur_collectif: false,
		generateur_multi_batiment: false,
		position_volume_chauffe: false,
		generateur_mixte_id: null,
		reseau_chaleur_id: null,
	},
	signaletique: {
		pn: 20,
		cop: null,
		volume_stockage: 0,
		ballon_vertical: null,
		label: null,
		mode_combustion: "standard",
		ventouse: true,
		pveilleuse: null,
		qp0: null,
		rpn: null,
	},
};

export const CHAUFFE_EAU_ELECTRIQUE: ChauffeEauElectrique = {
	id: "ec500000-0000-4000-8000-000000000204",
	description: "Ballon électrique",
	type: "chauffe_eau",
	energie: "electricite",
	bienergie: null,
	annee_installation: 2019,
	position: {
		generateur_collectif: false,
		generateur_multi_batiment: false,
		position_volume_chauffe: true,
		generateur_mixte_id: null,
		reseau_chaleur_id: null,
	},
	signaletique: {
		pn: 2.4,
		cop: null,
		volume_stockage: 150,
		ballon_vertical: true,
		label: "ne_performance_a",
		mode_combustion: null,
		ventouse: null,
		pveilleuse: null,
		qp0: null,
		rpn: null,
	},
};

export const CHAUFFE_EAU_THERMODYNAMIQUE: ChauffeEauThermodynamique = {
	id: "ec500000-0000-4000-8000-000000000205",
	description: "Chauffe-eau thermodynamique sur air ambiant",
	type: "cet_air_ambiant",
	energie: "electricite",
	bienergie: null,
	annee_installation: 2020,
	position: {
		generateur_collectif: false,
		generateur_multi_batiment: false,
		position_volume_chauffe: true,
		generateur_mixte_id: null,
		reseau_chaleur_id: null,
	},
	signaletique: {
		pn: 2,
		cop: 3.2,
		volume_stockage: 200,
		ballon_vertical: null,
		label: null,
		mode_combustion: null,
		ventouse: null,
		pveilleuse: null,
		qp0: null,
		rpn: null,
	},
};

export const POELE_BOUILLEUR: PoeleBouilleur = {
	id: "ec500000-0000-4000-8000-000000000206",
	description: "Poêle bouilleur bois bûche",
	type: "poele_bouilleur",
	energie: "bois_buche",
	bienergie: null,
	annee_installation: 2012,
	position: {
		generateur_collectif: false,
		generateur_multi_batiment: false,
		position_volume_chauffe: true,
		generateur_mixte_id: null,
		reseau_chaleur_id: null,
	},
	signaletique: {
		pn: 12,
		cop: null,
		volume_stockage: 200,
		ballon_vertical: null,
		label: null,
		mode_combustion: null,
		ventouse: null,
		pveilleuse: null,
		qp0: null,
		rpn: null,
	},
};

export const PAC_SIMPLE: PacSimple = {
	id: "ec500000-0000-4000-8000-000000000207",
	description: "PAC air/eau",
	type: "pac_air_eau",
	energie: "electricite",
	bienergie: null,
	annee_installation: 2021,
	position: {
		generateur_collectif: false,
		generateur_multi_batiment: false,
		position_volume_chauffe: false,
		generateur_mixte_id: null,
		reseau_chaleur_id: null,
	},
	signaletique: {
		pn: 8,
		cop: 2.8,
		volume_stockage: 180,
		ballon_vertical: null,
		label: null,
		mode_combustion: null,
		ventouse: null,
		pveilleuse: null,
		qp0: null,
		rpn: null,
	},
};

export const PAC_HYBRIDE: PacHybride = {
	id: "ec500000-0000-4000-8000-000000000208",
	description: "PAC hybride air/eau + chaudière gaz",
	type: "pac_air_eau",
	energie: "electricite",
	bienergie: "gaz_naturel",
	annee_installation: 2021,
	position: {
		generateur_collectif: false,
		generateur_multi_batiment: false,
		position_volume_chauffe: false,
		generateur_mixte_id: null,
		reseau_chaleur_id: null,
	},
	signaletique: {
		pn: 8,
		cop: 2.8,
		volume_stockage: 180,
		ballon_vertical: null,
		label: null,
		mode_combustion: "condensation",
		ventouse: true,
		pveilleuse: null,
		qp0: null,
		rpn: null,
	},
};

export const RESEAU_CHALEUR: ReseauChaleur = {
	id: "ec500000-0000-4000-8000-000000000209",
	description: "Réseau de chaleur urbain",
	type: "reseau_chaleur",
	energie: "reseau_chaleur",
	bienergie: null,
	annee_installation: null,
	position: {
		generateur_collectif: true,
		generateur_multi_batiment: true,
		position_volume_chauffe: false,
		generateur_mixte_id: null,
		// Identifiant libre (non UUID) du réseau de chaleur
		reseau_chaleur_id: "7501C",
	},
	signaletique: {
		pn: null,
		cop: null,
		volume_stockage: null,
		ballon_vertical: null,
		label: null,
		mode_combustion: null,
		ventouse: null,
		pveilleuse: null,
		qp0: null,
		rpn: null,
	},
};

export const GENERATEUR_COLLECTIF_INCONNU: GenerateurCollectifInconnu = {
	id: "ec500000-0000-4000-8000-000000000210",
	description: "Production collective non identifiée",
	type: null,
	energie: null,
	bienergie: null,
	annee_installation: null,
	position: {
		generateur_collectif: true,
		generateur_multi_batiment: false,
		position_volume_chauffe: false,
		generateur_mixte_id: null,
		reseau_chaleur_id: null,
	},
	signaletique: {
		pn: null,
		cop: null,
		volume_stockage: null,
		ballon_vertical: null,
		label: null,
		mode_combustion: null,
		ventouse: null,
		pveilleuse: null,
		qp0: null,
		rpn: null,
	},
};

/** Ensemble des fixtures, une par branche de l'union `Generateur`. */
export const GENERATEURS: Generateur[] = [
	CHAUDIERE_COMBUSTION,
	CHAUDIERE_ELECTRIQUE,
	CHAUFFE_EAU_GAZ,
	CHAUFFE_EAU_ELECTRIQUE,
	CHAUFFE_EAU_THERMODYNAMIQUE,
	POELE_BOUILLEUR,
	PAC_SIMPLE,
	PAC_HYBRIDE,
	RESEAU_CHALEUR,
	GENERATEUR_COLLECTIF_INCONNU,
];

export const withPerformance = (value: Generateur): GenerateurPerformance => ({
	...value,
	data: {
		consommations: [
			{
				energie: "electricite",
				usage: "ecs",
				cef: 1000,
				cef_enr: 0,
				cep: 2300,
				eges: 79,
			},
		],
		pn: 24,
		pdim: 20,
		pecs: 2,
		vs: 150,
		paux: 0,
		cop: null,
		rpn: null,
		qp0: null,
		pveilleuse: null,
		qgw: 300,
		qgw_rec: 0,
		qgen: 200,
		qgen_rec: 0,
		cr: 0.1,
		cper: 0.5,
	},
});
