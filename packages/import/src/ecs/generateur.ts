import { ecs } from "@open-dpe-logement/models";
import type { Input, GenerateurEcs, InstallationEcs } from "./types.js";
import { mapAnneeConstruction, findReference, resolveId } from "../common.js";
import { MappingError } from "../errors.js";

type Props = {
	input: Input;
	installation: InstallationEcs;
	generateur: GenerateurEcs;
	path: PropertyKey[];
};

const enums = {
	type: ecs.generateur.Type.enum,
	energie: ecs.generateur.EnergieEcs.enum,
	bienergie: ecs.generateur.Bienergie.enum,
	mode_combustion: ecs.generateur.ModeCombustion.enum,
};

export function mapGenerateur(props: Props): ecs.generateur.Generateur {
	switch (props.generateur.donnee_entree.enum_type_generateur_ecs_id) {
		case "1":
		case "2":
		case "3":
			return mapChauffeEauThermodynamique(props, enums.type.cet_air_ambiant);
		case "4":
		case "5":
		case "6":
			return mapChauffeEauThermodynamique(props, enums.type.cet_air_exterieur);
		case "7":
		case "8":
		case "9":
			return mapChauffeEauThermodynamique(props, enums.type.cet_air_extrait);
		case "10":
		case "11":
		case "12":
			return mapPacSimple(props, enums.type.pac_air_eau);
		case "13":
		case "14":
			return mapPoeleBouilleur(props, enums.energie.bois_buche);
		case "15":
		case "16":
		case "17":
		case "18":
		case "19":
		case "20":
		case "21":
			return mapChaudiereCombustion(props, enums.energie.bois_buche);
		case "22":
		case "23":
		case "24":
		case "25":
		case "26":
		case "27":
		case "28":
			return mapChaudiereCombustion(props, enums.energie.bois_plaquette);
		case "29":
		case "30":
		case "31":
		case "32":
		case "33":
		case "34":
			return mapChaudiereCombustion(props, enums.energie.bois_granule);
		case "35":
		case "36":
		case "37":
		case "38":
		case "39":
		case "40":
		case "41":
		case "42":
		case "43":
		case "44":
			return mapChaudiereCombustion(props, enums.energie.fioul);
		case "45":
		case "46":
		case "47":
		case "48":
		case "49":
		case "50":
		case "51":
		case "52":
		case "53":
		case "54":
		case "55":
		case "56":
		case "57":
			return mapChaudiereCombustion(props, enums.energie.gaz_naturel);
		case "58":
		case "59":
		case "60":
		case "61":
		case "62":
		case "63":
		case "64":
		case "65":
		case "66":
		case "67":
			return mapChauffeEauGaz(props, enums.energie.gaz_naturel);
		case "68":
		case "69":
		case "70":
		case "71":
			return mapChauffeEauElectrique(props);
		case "72":
		case "73":
			return mapReseauChaleur(props);
		case "74":
			return mapChaudiereCombustion(props, enums.energie.bois_buche);
		case "75":
			return mapChaudiereCombustion(props, enums.energie.fioul);
		case "76":
			return mapChaudiereCombustion(props, enums.energie.gaz_naturel);
		case "77":
			return mapPacSimple(props, enums.type.pac_air_eau);
		case "78":
		case "79":
		case "80":
		case "81":
		case "82":
		case "83":
			throw new MappingError(
				[...props.path, "donnee_entree", "enum_type_generateur_ecs_id"],
				"Énumération hors méthode / obsolète",
			);

		case "84":
			return mapGenerateurCollectifInconnu(props);
		case "85":
		case "86":
		case "87":
		case "88":
		case "89":
		case "90":
		case "91":
			return mapChaudiereCombustion(props, enums.energie.charbon);
		case "92":
		case "93":
		case "94":
		case "95":
		case "96":
		case "97":
		case "98":
		case "99":
		case "100":
		case "101":
		case "102":
		case "103":
		case "104":
			return mapChaudiereCombustion(props, enums.energie.gpl);
		case "105":
		case "106":
		case "107":
		case "108":
		case "109":
		case "110":
		case "111":
		case "112":
		case "113":
		case "114":
			return mapChauffeEauGaz(props, enums.energie.gpl);
		case "115":
		case "116":
			return mapPoeleBouilleur(props, enums.energie.bois_buche);
		case "117":
			return mapChauffeEauElectrique(props);
		case "118":
			return mapChaudiereElectrique(props);
		case "119":
			return mapReseauChaleur(props);
		case "120":
		case "121":
			return mapPacHybride(
				props,
				enums.type.pac_air_eau,
				enums.bienergie.gaz_naturel,
			);
		case "122":
		case "123":
			return mapPacHybride(
				props,
				enums.type.pac_air_eau,
				enums.bienergie.fioul,
			);
		case "124":
		case "125":
			return mapPacHybride(
				props,
				enums.type.pac_air_eau,
				enums.bienergie.bois_granule,
			);
		case "126":
		case "127":
		case "128":
			return mapPacHybride(
				props,
				enums.type.pac_air_eau,
				enums.bienergie.bois_buche,
			);
		case "129":
		case "130":
		case "131":
			return mapPacHybride(
				props,
				enums.type.pac_air_eau,
				enums.bienergie.bois_plaquette,
			);
		case "132":
		case "133":
			return mapPacHybride(props, enums.type.pac_air_eau, enums.bienergie.gpl);
		case "134":
			return mapChaudiereCombustion(props, enums.energie.charbon);
	}
}

function mapGenerateurBase(
	props: Props,
): Omit<ecs.generateur.GenerateurBase, "type" | "energie" | "bienergie"> {
	return {
		id: mapID(props),
		description: mapDescription(props),
		annee_installation: mapAnneeInstallation(props),
		position: mapPosition(props),
		signaletique: mapSignaletique(props),
	};
}

function mapChaudiereBase(
	props: Props,
): Omit<ecs.generateur.ChaudiereBase, "energie"> {
	const value = mapGenerateurBase(props);
	return {
		...value,
		type: enums.type.chaudiere,
		bienergie: null,
		position: {
			...value.position,
			reseau_chaleur_id: null,
		},
		signaletique: {
			...value.signaletique,
			cop: null,
			ballon_vertical: null,
			label: null,
		},
	};
}

function mapChaudiereCombustion(
	props: Props,
	energie: ecs.generateur.ChaudiereCombustion["energie"],
): ecs.generateur.ChaudiereCombustion {
	return { ...mapChaudiereBase(props), energie };
}

function mapChaudiereElectrique(
	props: Props,
): ecs.generateur.ChaudiereElectrique {
	const value = mapChaudiereBase(props);
	return {
		...value,
		energie: enums.energie.electricite,
		signaletique: {
			...value.signaletique,
			mode_combustion: null,
			ventouse: null,
			rpn: null,
			pveilleuse: null,
			qp0: null,
		},
	};
}

function mapPoeleBouilleur(
	props: Props,
	energie: ecs.generateur.PoeleBouilleur["energie"],
): ecs.generateur.PoeleBouilleur {
	const value = mapGenerateurBase(props);
	return {
		...value,
		type: enums.type.poele_bouilleur,
		energie,
		bienergie: null,
		position: {
			...value.position,
			generateur_collectif: false,
			generateur_multi_batiment: false,
			reseau_chaleur_id: null,
		},
		signaletique: {
			...value.signaletique,
			cop: null,
			label: null,
			ballon_vertical: null,
		},
	};
}

function mapChauffeEauBase(
	props: Props,
): Omit<ecs.generateur.ChauffeEauBase, "type" | "energie"> {
	const value = mapGenerateurBase(props);
	return {
		...value,
		bienergie: null,
		position: {
			...value.position,
			generateur_collectif: false,
			generateur_multi_batiment: false,
			generateur_mixte_id: null,
			reseau_chaleur_id: null,
		},
	};
}

function mapChauffeEauGaz(
	props: Props,
	energie: ecs.generateur.ChauffeEauGaz["energie"],
): ecs.generateur.ChauffeEauGaz {
	const value = mapChauffeEauBase(props);
	return {
		...value,
		type: enums.type.chauffe_eau,
		energie,
		signaletique: {
			...value.signaletique,
			cop: null,
			label: null,
			ballon_vertical: null,
			mode_combustion:
				value.signaletique.mode_combustion !==
				enums.mode_combustion.basse_temperature
					? value.signaletique.mode_combustion
					: null,
		},
	};
}

function mapChauffeEauElectrique(
	props: Props,
): ecs.generateur.ChauffeEauElectrique {
	const value = mapChauffeEauBase(props);
	return {
		...value,
		type: enums.type.chauffe_eau,
		energie: enums.energie.electricite,
		signaletique: {
			...value.signaletique,
			cop: null,
			label: null,
			ballon_vertical: null,
			mode_combustion: null,
			ventouse: null,
			pveilleuse: null,
			qp0: null,
			rpn: null,
		},
	};
}

function mapChauffeEauThermodynamique(
	props: Props,
	type: ecs.generateur.ChauffeEauThermodynamique["type"],
): ecs.generateur.ChauffeEauThermodynamique {
	const value = mapChauffeEauBase(props);
	return {
		...value,
		type,
		energie: enums.energie.electricite,
		signaletique: {
			...value.signaletique,
			label: null,
			ballon_vertical: null,
			mode_combustion: null,
			ventouse: null,
			pveilleuse: null,
			qp0: null,
			rpn: null,
		},
	};
}

function mapPacBase(
	props: Props,
): Omit<ecs.generateur.PacBase, "type" | "bienergie"> {
	const value = mapGenerateurBase(props);
	return {
		...value,
		energie: enums.energie.electricite,
		position: {
			...value.position,
			reseau_chaleur_id: null,
		},
		signaletique: {
			...value.signaletique,
			ballon_vertical: null,
			label: null,
		},
	};
}

function mapPacSimple(
	props: Props,
	type: ecs.generateur.PacSimple["type"],
): ecs.generateur.PacSimple {
	const value = mapPacBase(props);
	return {
		...value,
		type,
		bienergie: null,
		signaletique: {
			...value.signaletique,
			mode_combustion: null,
			ventouse: null,
			pveilleuse: null,
			qp0: null,
			rpn: null,
		},
	};
}

function mapPacHybride(
	props: Props,
	type: ecs.generateur.PacHybride["type"],
	bienergie: ecs.generateur.PacHybride["bienergie"],
): ecs.generateur.PacHybride {
	return { ...mapPacBase(props), type, bienergie };
}

function mapReseauChaleur(props: Props): ecs.generateur.ReseauChaleur {
	const value = mapGenerateurBase(props);
	return {
		...value,
		type: enums.type.reseau_chaleur,
		energie: enums.energie.reseau_chaleur,
		bienergie: null,
		position: {
			...value.position,
			generateur_collectif: true,
			generateur_multi_batiment: true,
			position_volume_chauffe: false,
			generateur_mixte_id: null,
		},
		signaletique: {
			volume_stockage: null,
			pn: null,
			cop: null,
			ballon_vertical: null,
			label: null,
			mode_combustion: null,
			ventouse: null,
			pveilleuse: null,
			qp0: null,
			rpn: null,
		},
	};
}

function mapGenerateurCollectifInconnu(
	props: Props,
): ecs.generateur.GenerateurCollectifInconnu {
	const value = mapGenerateurBase(props);
	return {
		...value,
		type: null,
		energie: null,
		bienergie: null,
		position: {
			...value.position,
			generateur_collectif: true,
			position_volume_chauffe: false,
			generateur_mixte_id: null,
			reseau_chaleur_id: null,
		},
		signaletique: {
			volume_stockage: null,
			pn: null,
			cop: null,
			ballon_vertical: null,
			label: null,
			mode_combustion: null,
			ventouse: null,
			pveilleuse: null,
			qp0: null,
			rpn: null,
		},
	};
}

function mapID(props: Props): ecs.generateur.Generateur["id"] {
	return resolveId(props.generateur.donnee_entree.reference);
}

function mapDescription(
	props: Props,
): ecs.generateur.Generateur["description"] {
	return props.generateur.donnee_entree.description ?? "Non renseigné";
}

function mapBienergie(props: Props): ecs.generateur.Generateur["bienergie"] {
	switch (props.generateur.donnee_entree.enum_type_generateur_ecs_id) {
		case "120":
		case "121":
			return enums.energie.gaz_naturel;
		case "122":
		case "123":
			return enums.energie.fioul;
		case "124":
		case "125":
			return enums.energie.bois_granule;
		case "126":
		case "127":
			return enums.energie.bois_buche;
		case "128":
		case "129":
		case "130":
		case "131":
			return enums.energie.bois_plaquette;
		case "132":
		case "133":
			return enums.energie.gpl;
		default:
			return null;
	}
}

function mapAnneeInstallation(
	props: Props,
): ecs.generateur.Generateur["annee_installation"] {
	const annee_construction = mapAnneeConstruction(props.input);
	switch (props.generateur.donnee_entree.enum_type_generateur_ecs_id) {
		case "35":
			return Math.max(annee_construction, 1969);
		case "36":
			return Math.max(annee_construction, 1975);
		case "15":
		case "22":
		case "29":
		case "85":
			return Math.max(annee_construction, 1977);
		case "63":
		case "110":
			return Math.max(annee_construction, 1979);
		case "37":
		case "45":
		case "92":
		case "46":
		case "54":
		case "93":
		case "101":
			return Math.max(annee_construction, 1980);
		case "58":
		case "64":
		case "105":
		case "111":
			return Math.max(annee_construction, 1989);
		case "38":
		case "47":
		case "94":
			return Math.max(annee_construction, 1990);
		case "16":
		case "23":
		case "30":
		case "86":
			return Math.max(annee_construction, 1994);
		case "48":
		case "51":
		case "55":
		case "59":
		case "61":
		case "65":
		case "95":
		case "98":
		case "102":
		case "106":
		case "108":
		case "112":
			return Math.max(annee_construction, 2000);
		case "17":
		case "24":
		case "31":
		case "87":
			return Math.max(annee_construction, 2003);
		case "1":
		case "4":
		case "7":
		case "10":
			return Math.max(annee_construction, 2009);
		case "13":
		case "115":
			return Math.max(annee_construction, 2011);
		case "18":
		case "25":
		case "32":
		case "88":
			return Math.max(annee_construction, 2012);
		case "2":
		case "5":
		case "8":
		case "11":
			return Math.max(annee_construction, 2014);
		case "39":
		case "41":
		case "43":
		case "49":
		case "52":
		case "56":
		case "66":
		case "96":
		case "99":
		case "103":
		case "113":
			return Math.max(annee_construction, 2015);
		case "19":
		case "26":
		case "89":
			return Math.max(annee_construction, 2017);
		case "20":
		case "27":
		case "33":
		case "90":
			return Math.max(annee_construction, 2019);
		default:
			return null;
	}
}

function mapPosition(props: Props): ecs.generateur.Position {
	return {
		generateur_collectif: mapGenerateurCollectif(props),
		generateur_multi_batiment: mapGenerateurMultiBatiment(props),
		position_volume_chauffe: mapPositionVolumeChauffe(props),
		reseau_chaleur_id: mapReseauChaleurID(props),
		generateur_mixte_id: mapGenerateurMixteID(props),
	};
}

function mapReseauChaleurID(
	props: Props,
): ecs.generateur.Position["reseau_chaleur_id"] {
	return props.generateur.donnee_entree.identifiant_reseau_chaleur ?? null;
}

/**
 * Miroir de `chauffage/generateur.ts::mapGenerateurMixteID` — voir sa
 * documentation : deux conventions ADEME coexistent (clé de pairage
 * partagée, ou référence croisée directe vers la `reference` propre de
 * l'homologue)`.
 */
function mapGenerateurMixteID(
	props: Props,
): ecs.generateur.Position["generateur_mixte_id"] {
	const ref = props.generateur.donnee_entree.reference_generateur_mixte;
	if (!ref) return null;

	const generateurs =
		props.input.logement.installation_chauffage_collection.flatMap(
			(inst) => inst.generateur_chauffage_collection,
		);

	const mixteReferences = generateurs
		.map((gen) => gen.donnee_entree.reference_generateur_mixte)
		.filter((reference) => reference !== null && reference !== undefined);
	const matchedMixteRef = findReference(ref, mixteReferences);
	if (matchedMixteRef) {
		const match = generateurs.find(
			(gen) => gen.donnee_entree.reference_generateur_mixte === matchedMixteRef,
		);
		if (match) return resolveId(match.donnee_entree.reference);
	}

	const ownReferences = generateurs.map((gen) => gen.donnee_entree.reference);
	const matchedOwnRef = findReference(ref, ownReferences);
	if (matchedOwnRef) {
		const match = generateurs.find(
			(gen) => gen.donnee_entree.reference === matchedOwnRef,
		);
		if (match) return resolveId(match.donnee_entree.reference);
	}
	throw new MappingError(
		[...props.path, "donnee_entree", "reference_generateur_mixte"],
		"Référence du générateur mixte introuvable",
	);
}

function mapGenerateurMultiBatiment(
	props: Props,
): ecs.generateur.Position["generateur_multi_batiment"] {
	switch (props.generateur.donnee_entree.enum_type_generateur_ecs_id) {
		case "74":
		case "75":
		case "76":
		case "77":
		case "134":
			return true;
		default:
			return false;
	}
}

function mapGenerateurCollectif(
	props: Props,
): ecs.generateur.Position["generateur_collectif"] {
	if (mapGenerateurMultiBatiment(props)) return true;

	switch (props.installation.donnee_entree.enum_type_installation_id) {
		case "2":
		case "3":
		case "4":
			return true;
		default:
			return false;
	}
}

function mapPositionVolumeChauffe(
	props: Props,
): ecs.generateur.Position["position_volume_chauffe"] {
	return props.generateur.donnee_entree.position_volume_chauffe ?? false;
}

function mapSignaletique(props: Props): ecs.generateur.Signaletique {
	return {
		pn: mapPn(props),
		volume_stockage: mapVolumeStockage(props),
		ballon_vertical: mapBallonVertical(props),
		label: mapLabel(props),
		mode_combustion: mapModeCombustion(props),
		ventouse: mapVentouse(props),
		pveilleuse: mapPveilleuse(props),
		qp0: mapQP0(props),
		rpn: mapRpn(props),
		cop: mapCOP(props),
	};
}

function mapPn(props: Props): ecs.generateur.Signaletique["pn"] {
	switch (props.generateur.donnee_entree.enum_methode_saisie_carac_sys_id) {
		case "2":
		case "3":
		case "4":
		case "5":
			return props.generateur.donnee_intermediaire.pn
				? props.generateur.donnee_intermediaire.pn / 1000
				: null;
		default:
			return null;
	}
}

function mapVolumeStockage(
	props: Props,
): ecs.generateur.Signaletique["volume_stockage"] {
	switch (props.generateur.donnee_entree.enum_type_stockage_ecs_id) {
		case "1":
		case "2":
			return 0;
		default:
			return props.generateur.donnee_entree.volume_stockage ?? 0;
	}
}

function mapBallonVertical(
	props: Props,
): ecs.generateur.Signaletique["ballon_vertical"] {
	switch (props.generateur.donnee_entree.enum_type_generateur_ecs_id) {
		case "68":
			return false;
		case "69":
		case "70":
		case "71":
		case "117":
			return true;
		default:
			return null;
	}
}

function mapLabel(props: Props): ecs.generateur.Signaletique["label"] {
	switch (props.generateur.donnee_entree.enum_type_generateur_ecs_id) {
		case "70":
			return ecs.generateur.Label.enum.ne_performance_b;
		case "71":
			return ecs.generateur.Label.enum.ne_performance_c;
		default:
			return null;
	}
}

function mapModeCombustion(
	props: Props,
): ecs.generateur.Signaletique["mode_combustion"] {
	switch (props.generateur.donnee_entree.enum_type_generateur_ecs_id) {
		case "15":
		case "16":
		case "17":
		case "18":
		case "19":
		case "20":
		case "21":
		case "22":
		case "23":
		case "24":
		case "25":
		case "26":
		case "27":
		case "28":
		case "29":
		case "30":
		case "31":
		case "32":
		case "33":
		case "34":
		case "35":
		case "36":
		case "37":
		case "38":
		case "39":
		case "40":
		case "45":
		case "46":
		case "47":
		case "48":
		case "49":
		case "50":
		case "58":
		case "59":
		case "60":
		case "63":
		case "64":
		case "65":
		case "66":
		case "67":
		case "85":
		case "86":
		case "87":
		case "88":
		case "89":
		case "90":
		case "91":
		case "92":
		case "93":
		case "94":
		case "95":
		case "96":
		case "97":
		case "105":
		case "106":
		case "107":
		case "110":
		case "111":
		case "112":
		case "113":
		case "114":
		case "115":
		case "116":
		case "124":
		case "125":
		case "126":
		case "127":
		case "128":
		case "129":
		case "130":
		case "131":
			return ecs.generateur.ModeCombustion.enum.standard;
		case "41":
		case "42":
		case "51":
		case "52":
		case "53":
		case "98":
		case "99":
		case "100":
			return ecs.generateur.ModeCombustion.enum.basse_temperature;
		case "43":
		case "44":
		case "54":
		case "55":
		case "56":
		case "57":
		case "61":
		case "62":
		case "101":
		case "102":
		case "103":
		case "104":
		case "108":
		case "109":
		case "120":
		case "121":
		case "122":
		case "123":
		case "132":
		case "133":
			return ecs.generateur.ModeCombustion.enum.condensation;
		default:
			return null;
	}
}

function mapVentouse(props: Props): ecs.generateur.Signaletique["ventouse"] {
	return props.generateur.donnee_entree.presence_ventouse ?? null;
}

function mapQP0(props: Props): ecs.generateur.Signaletique["qp0"] {
	switch (props.generateur.donnee_entree.enum_methode_saisie_carac_sys_id) {
		case "4":
		case "5":
			return props.generateur.donnee_intermediaire.qp0 ?? null;
		default:
			return null;
	}
}

/**
 * @note Saisie à partir de la plaque signalétique ou d'une documentation technique non couverte par le modèle ADEME.
 */
function mapPveilleuse(
	props: Props,
): ecs.generateur.Signaletique["pveilleuse"] {
	return props.generateur.donnee_entree.enum_methode_saisie_carac_sys_id === "5"
		? props.generateur.donnee_intermediaire.pveilleuse || null
		: null;
}

function mapRpn(props: Props): ecs.generateur.Signaletique["rpn"] {
	switch (props.generateur.donnee_entree.enum_methode_saisie_carac_sys_id) {
		case "3":
		case "4":
		case "5":
			return props.generateur.donnee_intermediaire.rpn ?? null;
		default:
			return null;
	}
}

function mapCOP(props: Props): ecs.generateur.Signaletique["cop"] {
	return props.generateur.donnee_entree.enum_methode_saisie_carac_sys_id === "6"
		? (props.generateur.donnee_intermediaire.cop ?? null)
		: null;
}
