import type {
	Generateur,
	GenerateurPerformance,
	ChaudiereCombustion,
	ChaudiereElectrique,
	PoeleBouilleur,
	PoeleOuInsert,
	GenerateurAirChaudCombustion,
	GenerateurAirChaudElectrique,
	RadiateurGaz,
	EmetteurElectrique,
	PacAirAir,
	PacClassique,
	PacHybride,
	ReseauChaleur,
	GenerateurCollectifInconnu,
} from "../../src/chauffage/generateur/types.js";

/**
 * Identifiants des générateurs de chauffage (suffixe ...0002xx).
 * Constants pour permettre le croisement des références (systèmes, cascades).
 */
export const GENERATEUR_IDS = {
	chaudiere_combustion: "c4a0f000-0000-4000-8000-000000000201",
	chaudiere_electrique: "c4a0f000-0000-4000-8000-000000000202",
	poele_bouilleur: "c4a0f000-0000-4000-8000-000000000203",
	poele_ou_insert: "c4a0f000-0000-4000-8000-000000000204",
	generateur_air_chaud_combustion: "c4a0f000-0000-4000-8000-000000000205",
	generateur_air_chaud_electrique: "c4a0f000-0000-4000-8000-000000000206",
	radiateur_gaz: "c4a0f000-0000-4000-8000-000000000207",
	emetteur_electrique: "c4a0f000-0000-4000-8000-000000000208",
	pac_air_air: "c4a0f000-0000-4000-8000-000000000209",
	pac_classique: "c4a0f000-0000-4000-8000-000000000210",
	pac_hybride: "c4a0f000-0000-4000-8000-000000000211",
	reseau_chaleur: "c4a0f000-0000-4000-8000-000000000212",
	generateur_collectif_inconnu: "c4a0f000-0000-4000-8000-000000000213",
} as const;

/** Position d'un générateur individuel situé dans le volume chauffé. */
const POSITION_INDIVIDUELLE = {
	generateur_collectif: false,
	generateur_multi_batiment: false,
	position_volume_chauffe: true,
	generateur_mixte_id: null,
	reseau_chaleur_id: null,
} as const;

/** Signalétique entièrement non renseignée. */
const SIGNALETIQUE_VIDE = {
	pn: null,
	chaudiere_murale: null,
	label: null,
	scop: null,
	mode_combustion: null,
	ventouse: null,
	regulation: null,
	pveilleuse: null,
	qp0: null,
	rpn: null,
	rpint: null,
	tfonc30: null,
	tfonc100: null,
} as const;

export const CHAUDIERE_COMBUSTION: ChaudiereCombustion = {
	id: GENERATEUR_IDS.chaudiere_combustion,
	description: "Chaudière gaz à condensation",
	annee_installation: 2015,
	type: "chaudiere",
	energie: "gaz_naturel",
	bienergie: null,
	position: POSITION_INDIVIDUELLE,
	signaletique: {
		...SIGNALETIQUE_VIDE,
		pn: 24,
		chaudiere_murale: true,
		mode_combustion: "condensation",
		ventouse: true,
		regulation: true,
		pveilleuse: 0,
		qp0: 0.1,
		rpn: 0.95,
		rpint: 1.05,
		tfonc30: 30,
		tfonc100: 50,
	},
};

export const CHAUDIERE_ELECTRIQUE: ChaudiereElectrique = {
	id: GENERATEUR_IDS.chaudiere_electrique,
	description: "Chaudière électrique",
	annee_installation: 2010,
	type: "chaudiere",
	energie: "electricite",
	bienergie: null,
	position: POSITION_INDIVIDUELLE,
	signaletique: {
		...SIGNALETIQUE_VIDE,
		pn: 12,
		chaudiere_murale: true,
	},
};

export const POELE_BOUILLEUR: PoeleBouilleur = {
	id: GENERATEUR_IDS.poele_bouilleur,
	description: "Poêle bouilleur à granulés",
	annee_installation: 2018,
	type: "poele_bouilleur",
	energie: "bois_granule",
	bienergie: null,
	position: POSITION_INDIVIDUELLE,
	signaletique: {
		...SIGNALETIQUE_VIDE,
		pn: 15,
	},
};

export const POELE_OU_INSERT: PoeleOuInsert = {
	id: GENERATEUR_IDS.poele_ou_insert,
	description: "Poêle à bûches",
	annee_installation: 2012,
	type: "poele",
	energie: "bois_buche",
	bienergie: null,
	position: POSITION_INDIVIDUELLE,
	signaletique: {
		...SIGNALETIQUE_VIDE,
		label: "flamme_verte",
	},
};

export const GENERATEUR_AIR_CHAUD_COMBUSTION: GenerateurAirChaudCombustion = {
	id: GENERATEUR_IDS.generateur_air_chaud_combustion,
	description: "Générateur d'air chaud fioul",
	annee_installation: 2000,
	type: "generateur_air_chaud",
	energie: "fioul",
	bienergie: null,
	position: POSITION_INDIVIDUELLE,
	signaletique: {
		...SIGNALETIQUE_VIDE,
		pn: 20,
		mode_combustion: "standard",
	},
};

export const GENERATEUR_AIR_CHAUD_ELECTRIQUE: GenerateurAirChaudElectrique = {
	id: GENERATEUR_IDS.generateur_air_chaud_electrique,
	description: "Générateur d'air chaud électrique",
	annee_installation: 2005,
	type: "generateur_air_chaud",
	energie: "electricite",
	bienergie: null,
	position: POSITION_INDIVIDUELLE,
	signaletique: SIGNALETIQUE_VIDE,
};

export const RADIATEUR_GAZ: RadiateurGaz = {
	id: GENERATEUR_IDS.radiateur_gaz,
	description: "Radiateur gaz à ventouse",
	annee_installation: 1995,
	type: "radiateur_gaz",
	energie: "gaz_naturel",
	bienergie: null,
	position: POSITION_INDIVIDUELLE,
	signaletique: {
		...SIGNALETIQUE_VIDE,
		ventouse: true,
	},
};

export const EMETTEUR_ELECTRIQUE: EmetteurElectrique = {
	id: GENERATEUR_IDS.emetteur_electrique,
	description: "Panneaux rayonnants électriques",
	annee_installation: 2016,
	type: "panneau_rayonnant_electrique",
	energie: "electricite",
	bienergie: null,
	position: POSITION_INDIVIDUELLE,
	signaletique: {
		...SIGNALETIQUE_VIDE,
		label: "nf_performance",
	},
};

export const PAC_AIR_AIR: PacAirAir = {
	id: GENERATEUR_IDS.pac_air_air,
	description: "PAC air/air réversible",
	annee_installation: 2019,
	type: "pac_air_air",
	energie: "electricite",
	bienergie: null,
	position: POSITION_INDIVIDUELLE,
	signaletique: {
		...SIGNALETIQUE_VIDE,
		scop: 3.8,
	},
};

export const PAC_CLASSIQUE: PacClassique = {
	id: GENERATEUR_IDS.pac_classique,
	description: "PAC air/eau",
	annee_installation: 2020,
	type: "pac_air_eau",
	energie: "electricite",
	bienergie: null,
	position: { ...POSITION_INDIVIDUELLE, position_volume_chauffe: false },
	signaletique: {
		...SIGNALETIQUE_VIDE,
		pn: 8,
		scop: 3.5,
	},
};

export const PAC_HYBRIDE: PacHybride = {
	id: GENERATEUR_IDS.pac_hybride,
	description: "PAC hybride air/eau + gaz",
	annee_installation: 2021,
	type: "pac_air_eau",
	energie: "electricite",
	bienergie: "gaz_naturel",
	position: { ...POSITION_INDIVIDUELLE, position_volume_chauffe: false },
	signaletique: {
		...SIGNALETIQUE_VIDE,
		pn: 10,
		scop: 3.2,
		mode_combustion: "condensation",
	},
};

export const RESEAU_CHALEUR: ReseauChaleur = {
	id: GENERATEUR_IDS.reseau_chaleur,
	description: "Réseau de chaleur urbain",
	annee_installation: null,
	type: "reseau_chaleur",
	energie: "reseau_chaleur",
	bienergie: null,
	position: {
		generateur_collectif: true,
		generateur_multi_batiment: true,
		position_volume_chauffe: false,
		generateur_mixte_id: null,
		reseau_chaleur_id: "7501C",
	},
	signaletique: SIGNALETIQUE_VIDE,
};

export const GENERATEUR_COLLECTIF_INCONNU: GenerateurCollectifInconnu = {
	id: GENERATEUR_IDS.generateur_collectif_inconnu,
	description: "Générateur collectif non visité",
	annee_installation: null,
	type: null,
	energie: null,
	bienergie: null,
	position: {
		generateur_collectif: true,
		generateur_multi_batiment: false,
		position_volume_chauffe: false,
		generateur_mixte_id: null,
		reseau_chaleur_id: null,
	},
	signaletique: SIGNALETIQUE_VIDE,
};

/** Une fixture par variante (feuille) de l'union `Generateur`. */
export const GENERATEURS = {
	CHAUDIERE_COMBUSTION,
	CHAUDIERE_ELECTRIQUE,
	POELE_BOUILLEUR,
	POELE_OU_INSERT,
	GENERATEUR_AIR_CHAUD_COMBUSTION,
	GENERATEUR_AIR_CHAUD_ELECTRIQUE,
	RADIATEUR_GAZ,
	EMETTEUR_ELECTRIQUE,
	PAC_AIR_AIR,
	PAC_CLASSIQUE,
	PAC_HYBRIDE,
	RESEAU_CHALEUR,
	GENERATEUR_COLLECTIF_INCONNU,
} as const satisfies Record<string, Generateur>;

export type GenerateurFixture = keyof typeof GENERATEURS;

export const withPerformance = (value: Generateur): GenerateurPerformance => ({
	...value,
	data: {
		consommations: [],
		pn: 24,
		pdim: 10,
		pch: 8,
		paux: 0.1,
		rpn: null,
		rpint: null,
		qp0: null,
		qp30: null,
		qp50: null,
		qp100: null,
		pveilleuse: null,
		tfonc30: null,
		tfonc100: null,
		scop: null,
		qgen_rec: 0,
		qgen: 1000,
		cper: 1,
	},
});
