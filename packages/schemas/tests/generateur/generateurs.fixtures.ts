/**
 * Catalogue de générateurs valides, un par variante du schéma.
 *
 * La signalétique et la position sont des sur-ensembles : les propriétés
 * absentes d'une variante sont retirées par la validation. Il en va de même
 * du stockage (`null` par défaut), absent des variantes sans ballon.
 */

const SIGNALETIQUE = {
	pn: null,
	seer: null,
	scop: null,
	cop: null,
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
	stockage: null,
	...props,
});

export const GENERATEURS = {
	chaudiere_gaz: generateur("chaudiere-gaz", {
		type: "chaudiere",
		energie: "gaz_naturel",
	}),
	chaudiere_gaz_collective: generateur("chaudiere-gaz-collective", {
		type: "chaudiere",
		energie: "gaz_naturel",
		position: COLLECTIF,
	}),
	chaudiere_fioul: generateur("chaudiere-fioul", {
		type: "chaudiere",
		energie: "fioul",
	}),
	chaudiere_bois: generateur("chaudiere-bois", {
		type: "chaudiere",
		energie: "bois_granule",
	}),
	chaudiere_charbon: generateur("chaudiere-charbon", {
		type: "chaudiere",
		energie: "charbon",
	}),
	chaudiere_electrique: generateur("chaudiere-electrique", {
		type: "chaudiere",
		energie: "electricite",
	}),
	poele_bouilleur: generateur("poele-bouilleur", {
		type: "poele_bouilleur",
		energie: "bois_buche",
	}),
	poele: generateur("poele", {
		type: "poele",
		energie: "bois_buche",
	}),
	radiateur_gaz: generateur("radiateur-gaz", {
		type: "radiateur_gaz",
		energie: "gaz_naturel",
	}),
	convecteur: generateur("convecteur", {
		type: "convecteur_electrique",
		energie: "electricite",
	}),
	air_chaud_combustion: generateur("air-chaud-gaz", {
		type: "generateur_air_chaud",
		energie: "gaz_naturel",
	}),
	air_chaud_electrique: generateur("air-chaud-electrique", {
		type: "generateur_air_chaud",
		energie: "electricite",
	}),
	pac_air_air: generateur("pac-air-air", {
		type: "pac_air_air",
		energie: "electricite",
	}),
	pac_classique: generateur("pac-air-eau", {
		type: "pac_air_eau",
		energie: "electricite",
		bienergie: null,
	}),
	pac_hybride_gaz: generateur("pac-hybride-gaz", {
		type: "pac_air_eau",
		energie: "electricite",
		bienergie: "gaz_naturel",
	}),
	pac_hybride_fioul: generateur("pac-hybride-fioul", {
		type: "pac_eau_eau",
		energie: "electricite",
		bienergie: "fioul",
	}),
	pac_hybride_bois: generateur("pac-hybride-bois", {
		type: "pac_geothermique",
		energie: "electricite",
		bienergie: "bois_granule",
	}),
	chauffe_eau_gaz: generateur("chauffe-eau-gaz", {
		type: "chauffe_eau",
		energie: "gaz_naturel",
	}),
	chauffe_eau_electrique: generateur("chauffe-eau-electrique", {
		type: "chauffe_eau",
		energie: "electricite",
		stockage: {
			volume: 200,
			ballon_vertical: true,
			position_volume_chauffe: true,
		},
	}),
	chauffe_eau_thermodynamique: generateur("cet", {
		type: "cet_air_extrait",
		energie: "electricite",
	}),
	climatiseur: generateur("climatiseur", {
		type: "climatiseur",
		energie: "electricite",
	}),
	reseau_urbain: generateur("reseau-urbain", {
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
		type: null,
		energie: null,
		position: COLLECTIF,
	}),
};
