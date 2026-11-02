/**
 * Catalogue de générateurs valides, un par variante du schéma.
 *
 * La signalétique et la position sont des sur-ensembles : les propriétés
 * absentes d'une variante sont retirées par la validation.
 */

const SIGNALETIQUE = {
	pn: null,
	seer: null,
	scop: null,
	cop: null,
	chaudiere_murale: false,
	ballon_vertical: null,
	volume_stockage: null,
	label: null,
	mode_combustion: null,
	ventouse: null,
	regulation: null,
	pveilleuse: null,
	qp0: null,
	rpn: null,
	rpint: null,
	tfonc30: null,
	tfonc100: null,
};

const INDIVIDUEL = {
	generateur_collectif: false,
	generateur_multi_batiment: false,
	position_volume_chauffe: true,
	reseau_urbain_id: null,
};

const COLLECTIF = {
	generateur_collectif: true,
	generateur_multi_batiment: false,
	position_volume_chauffe: false,
	reseau_urbain_id: null,
};

const generateur = (
	reference: string,
	props: Record<string, unknown>,
): Record<string, unknown> & { reference: string } => ({
	reference,
	description: reference,
	annee_installation: null,
	position: INDIVIDUEL,
	signaletique: SIGNALETIQUE,
	...props,
});

export const GENERATEURS = {
	chaudiere_gaz: generateur("chaudiere-gaz", {
		usages: ["chauffage", "ecs"],
		type: "chaudiere",
		energie: "gaz_naturel",
	}),
	chaudiere_gaz_collective: generateur("chaudiere-gaz-collective", {
		usages: ["chauffage"],
		type: "chaudiere",
		energie: "gaz_naturel",
		position: COLLECTIF,
	}),
	chaudiere_fioul: generateur("chaudiere-fioul", {
		usages: ["chauffage"],
		type: "chaudiere",
		energie: "fioul",
	}),
	chaudiere_bois: generateur("chaudiere-bois", {
		usages: ["chauffage"],
		type: "chaudiere",
		energie: "bois_granule",
	}),
	chaudiere_electrique: generateur("chaudiere-electrique", {
		usages: ["chauffage"],
		type: "chaudiere",
		energie: "electricite",
	}),
	poele_bouilleur: generateur("poele-bouilleur", {
		usages: ["chauffage", "ecs"],
		type: "poele_bouilleur",
		energie: "bois_buche",
	}),
	poele: generateur("poele", {
		usages: ["chauffage"],
		type: "poele",
		energie: "bois_buche",
	}),
	radiateur_gaz: generateur("radiateur-gaz", {
		usages: ["chauffage"],
		type: "radiateur_gaz",
		energie: "gaz_naturel",
	}),
	convecteur: generateur("convecteur", {
		usages: ["chauffage"],
		type: "convecteur_electrique",
		energie: "electricite",
	}),
	air_chaud_combustion: generateur("air-chaud-gaz", {
		usages: ["chauffage"],
		type: "generateur_air_chaud",
		energie: "gaz_naturel",
	}),
	air_chaud_electrique: generateur("air-chaud-electrique", {
		usages: ["chauffage"],
		type: "generateur_air_chaud",
		energie: "electricite",
	}),
	pac_air_air: generateur("pac-air-air", {
		usages: ["chauffage", "refroidissement"],
		type: "pac_air_air",
		energie: "electricite",
	}),
	pac_classique: generateur("pac-air-eau", {
		usages: ["chauffage", "ecs"],
		type: "pac_air_eau",
		energie: "electricite",
		bienergie: null,
	}),
	pac_hybride_gaz: generateur("pac-hybride-gaz", {
		usages: ["chauffage"],
		type: "pac_air_eau",
		energie: "electricite",
		bienergie: "gaz_naturel",
	}),
	pac_hybride_fioul: generateur("pac-hybride-fioul", {
		usages: ["chauffage"],
		type: "pac_eau_eau",
		energie: "electricite",
		bienergie: "fioul",
	}),
	pac_hybride_bois: generateur("pac-hybride-bois", {
		usages: ["chauffage"],
		type: "pac_geothermique",
		energie: "electricite",
		bienergie: "bois_granule",
	}),
	chauffe_eau_gaz: generateur("chauffe-eau-gaz", {
		usages: ["ecs"],
		type: "chauffe_eau",
		energie: "gaz_naturel",
	}),
	chauffe_eau_electrique: generateur("chauffe-eau-electrique", {
		usages: ["ecs"],
		type: "chauffe_eau",
		energie: "electricite",
	}),
	chauffe_eau_thermodynamique: generateur("cet", {
		usages: ["ecs"],
		type: "cet_air_extrait",
		energie: "electricite",
	}),
	climatiseur: generateur("climatiseur", {
		usages: ["refroidissement"],
		type: "climatiseur",
		energie: "electricite",
	}),
	reseau_urbain: generateur("reseau-urbain", {
		usages: ["chauffage", "ecs"],
		type: "reseau_urbain",
		energie: "reseau_urbain",
		position: {
			generateur_collectif: true,
			generateur_multi_batiment: true,
			position_volume_chauffe: false,
			reseau_urbain_id: "7501C",
		},
	}),
	collectif_inconnu: generateur("collectif-inconnu", {
		usages: ["chauffage", "ecs"],
		type: null,
		energie: null,
		position: COLLECTIF,
	}),
};
