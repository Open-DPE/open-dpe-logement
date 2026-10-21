import { chauffage, common } from "@open-dpe-logement/models";

import type {
	Input,
	GenerateurChauffage,
	InstallationChauffage,
} from "./types.js";

import {
	isPACHybridePartiePAC,
	isPACHybridePartieChaudiere,
	supportsGenerateur,
} from "./common.js";

import { findReference, resolveId, mapAnneeConstruction } from "../common.js";
import { MappingError } from "../errors.js";

type Props = {
	input: Input;
	generateur: GenerateurChauffage;
	installation: InstallationChauffage;
	path: PropertyKey[];
};

const enums = {
	type: chauffage.generateur.Type.enum,
	energie: chauffage.generateur.EnergieChauffage.enum,
	bienergie: chauffage.generateur.Bienergie.enum,
	mode_combustion: chauffage.generateur.ModeCombustion.enum,
	label: chauffage.generateur.Label.enum,
};

export function mapGenerateur(
	props: Props,
): chauffage.generateur.Generateur | null {
	const enum_type_generateur_ch_id =
		props.generateur.donnee_entree.enum_type_generateur_ch_id;
	if (!supportsGenerateur(enum_type_generateur_ch_id)) return null;
	switch (enum_type_generateur_ch_id) {
		case "1":
		case "2":
		case "3":
			return mapPacAirAir(props);
		case "4":
		case "5":
		case "6":
		case "7":
			return mapPacClassique(props, enums.type.pac_air_eau);
		case "8":
		case "9":
		case "10":
		case "11":
			return mapPacClassique(props, enums.type.pac_eau_eau);
		case "12":
		case "13":
		case "14":
		case "15":
			return mapPacClassique(props, enums.type.pac_eau_glycolee_eau);
		case "16":
		case "17":
		case "18":
		case "19":
			return mapPacClassique(props, enums.type.pac_geothermique);
		case "20":
			return mapPoeleOuInsert(
				props,
				enums.type.cuisiniere,
				enums.energie.bois_buche,
			);
		case "21":
			return mapPoeleOuInsert(
				props,
				enums.type.foyer_ferme,
				enums.energie.bois_buche,
			);
		case "22":
			return mapPoeleOuInsert(
				props,
				enums.type.poele,
				enums.energie.bois_buche,
			);
		case "23":
			return mapPoeleOuInsert(
				props,
				enums.type.insert,
				enums.energie.bois_buche,
			);
		case "24":
			return mapPoeleOuInsert(
				props,
				enums.type.cuisiniere,
				enums.energie.bois_buche,
			);
		case "25":
			return mapPoeleOuInsert(
				props,
				enums.type.foyer_ferme,
				enums.energie.bois_buche,
			);
		case "26":
			return mapPoeleOuInsert(
				props,
				enums.type.poele,
				enums.energie.bois_buche,
			);
		case "27":
			return mapPoeleOuInsert(
				props,
				enums.type.insert,
				enums.energie.bois_buche,
			);
		case "28":
			return mapPoeleOuInsert(
				props,
				enums.type.cuisiniere,
				enums.energie.bois_buche,
			);
		case "29":
			return mapPoeleOuInsert(
				props,
				enums.type.foyer_ferme,
				enums.energie.bois_buche,
			);
		case "30":
			return mapPoeleOuInsert(
				props,
				enums.type.poele,
				enums.energie.bois_buche,
			);
		case "31":
			return mapPoeleOuInsert(
				props,
				enums.type.insert,
				enums.energie.bois_buche,
			);
		case "32":
			return mapPoeleOuInsert(
				props,
				enums.type.cuisiniere,
				enums.energie.bois_buche,
			);
		case "33":
			return mapPoeleOuInsert(
				props,
				enums.type.foyer_ferme,
				enums.energie.bois_buche,
			);
		case "34":
			return mapPoeleOuInsert(
				props,
				enums.type.poele,
				enums.energie.bois_buche,
			);
		case "35":
			return mapPoeleOuInsert(
				props,
				enums.type.insert,
				enums.energie.bois_buche,
			);
		case "36":
			return mapPoeleOuInsert(
				props,
				enums.type.cuisiniere,
				enums.energie.bois_buche,
			);
		case "37":
			return mapPoeleOuInsert(
				props,
				enums.type.foyer_ferme,
				enums.energie.bois_buche,
			);
		case "38":
			return mapPoeleOuInsert(
				props,
				enums.type.poele,
				enums.energie.bois_buche,
			);
		case "39":
			return mapPoeleOuInsert(
				props,
				enums.type.insert,
				enums.energie.bois_buche,
			);
		case "40":
			return mapPoeleOuInsert(
				props,
				enums.type.cuisiniere,
				enums.energie.bois_buche,
			);
		case "41":
			return mapPoeleOuInsert(
				props,
				enums.type.foyer_ferme,
				enums.energie.bois_buche,
			);
		case "42":
			return mapPoeleOuInsert(
				props,
				enums.type.poele,
				enums.energie.bois_buche,
			);
		case "43":
			return mapPoeleOuInsert(
				props,
				enums.type.insert,
				enums.energie.bois_buche,
			);
		case "44":
		case "45":
		case "46":
			return mapPoeleOuInsert(
				props,
				enums.type.poele,
				enums.energie.bois_granule,
			);
		case "47": {
			const energie = mapEnergie(props);
			return mapPoeleOuInsert(
				props,
				enums.type.poele,
				energie && common.isEnergieCombustion(energie)
					? energie
					: enums.energie.fioul,
			);
		}
		case "48":
		case "49":
			return mapPoeleBouilleur(props, enums.energie.bois_buche);
		case "50":
		case "51":
		case "52": {
			const energie = mapEnergie(props);
			return mapGenerateurAirChaudCombustion(
				props,
				energie && common.isEnergieCombustion(energie)
					? energie
					: enums.energie.fioul,
			);
		}
		case "53":
		case "54": {
			const energie = mapEnergie(props);
			return mapGenerateurAirChaudCombustion(
				props,
				energie && common.isEnergieGaz(energie)
					? energie
					: enums.energie.gaz_naturel,
			);
		}
		case "55":
		case "56":
		case "57":
		case "58":
		case "59":
		case "60":
		case "61":
			return mapChaudiereCombustion(props, enums.energie.bois_buche);
		case "62":
		case "63":
		case "64":
		case "65":
		case "66":
		case "67":
		case "68":
			return mapChaudiereCombustion(props, enums.energie.bois_plaquette);
		case "69":
		case "70":
		case "71":
		case "72":
		case "73":
		case "74":
			return mapChaudiereCombustion(props, enums.energie.bois_plaquette);
		case "75":
		case "76":
		case "77":
		case "78":
		case "79":
		case "80":
		case "81":
		case "82":
		case "83":
		case "84":
			return mapChaudiereCombustion(props, enums.energie.fioul);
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
			return mapChaudiereCombustion(props, enums.energie.gaz_naturel);
		case "98":
			return mapEmetteurElectrique(props, enums.type.convecteur_electrique);
		case "99":
			return mapEmetteurElectrique(
				props,
				enums.type.panneau_rayonnant_electrique,
			);
		case "100":
		case "101":
			return mapEmetteurElectrique(props, enums.type.radiateur_electrique);
		case "102":
		case "103":
			return mapEmetteurElectrique(
				props,
				enums.type.plancher_rayonnant_electrique,
			);
		case "104":
			return mapEmetteurElectrique(
				props,
				enums.type.radiateur_electrique_accumulation,
			);
		case "105":
			return mapEmetteurElectrique(props, enums.type.convecteur_bi_jonction);
		case "106":
			return mapChaudiereElectrique(props);
		case "107":
		case "108":
			return mapReseauChaleur(props);
		case "109": {
			const energie = mapEnergie(props);
			return mapChaudiereCombustion(
				props,
				energie && common.isEnergieBois(energie)
					? energie
					: enums.energie.bois_buche,
			);
		}
		case "110":
			return mapChaudiereCombustion(props, enums.energie.fioul);
		case "111":
			return mapChaudiereCombustion(props, enums.energie.gaz_naturel);
		case "112":
			return mapPacClassique(props, enums.type.pac_air_eau);
		case "113":
		case "114":
		case "115":
		case "116":
		case "117":
		case "118":
			throw new MappingError(
				[...props.path, "donnee_entree", "enum_type_generateur_ch_id"],
				"Hors méthode",
			);
		case "119":
			return mapGenerateurCollectifInconnu(props);
		case "120":
		case "121":
		case "122":
		case "123":
		case "124":
		case "125":
		case "126":
			return mapChaudiereCombustion(props, enums.energie.charbon);
		case "127":
		case "128":
		case "129":
		case "130":
		case "131":
		case "132":
		case "133":
		case "134":
		case "135":
		case "136":
		case "137":
		case "138":
		case "139":
			return mapChaudiereCombustion(props, enums.energie.gpl);
		case "140":
		case "141":
			return mapPoeleBouilleur(props, enums.energie.bois_granule);
		case "142":
			return mapReseauChaleur(props);
		case "143":
		case "144":
			throw new MappingError(
				[...props.path, "donnee_entree", "enum_type_generateur_ch_id"],
				"Énumération obsolète",
			);
		case "145":
		case "146":
		case "147":
			return mapPacHybride(props, enums.type.pac_air_eau);
		case "162":
		case "163":
		case "164":
			return mapPacHybride(props, enums.type.pac_eau_eau);
		case "165":
		case "166":
		case "167":
			return mapPacHybride(props, enums.type.pac_eau_glycolee_eau);
		case "168":
		case "169":
		case "170":
			return mapPacHybride(props, enums.type.pac_geothermique);
		case "171":
			return mapChaudiereCombustion(props, enums.energie.charbon);
	}
}

function mapGenerateurBase(
	props: Props,
): Omit<chauffage.generateur.GenerateurBase, "type" | "energie" | "bienergie"> {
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
): Omit<chauffage.generateur.ChaudiereBase, "energie"> {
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
			chaudiere_murale: value.signaletique.chaudiere_murale ?? false,
			scop: null,
			label: null,
		},
	};
}

function mapChaudiereCombustion(
	props: Props,
	energie: chauffage.generateur.ChaudiereCombustion["energie"],
): chauffage.generateur.ChaudiereCombustion {
	return { ...mapChaudiereBase(props), energie };
}

function mapChaudiereElectrique(
	props: Props,
): chauffage.generateur.ChaudiereElectrique {
	const value = mapChaudiereBase(props);
	return {
		...value,
		energie: enums.energie.electricite,
		signaletique: {
			...value.signaletique,
			mode_combustion: null,
			ventouse: null,
			regulation: null,
			rpn: null,
			rpint: null,
			pveilleuse: null,
			qp0: null,
			tfonc30: null,
			tfonc100: null,
		},
	};
}

function mapPoeleBouilleur(
	props: Props,
	energie: chauffage.generateur.PoeleBouilleur["energie"],
): chauffage.generateur.PoeleBouilleur {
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
			scop: null,
			label: null,
			chaudiere_murale: null,
		},
	};
}

function mapPoeleOuInsert(
	props: Props,
	type: chauffage.generateur.PoeleOuInsert["type"],
	energie: chauffage.generateur.PoeleOuInsert["energie"],
): chauffage.generateur.PoeleOuInsert {
	const value = mapGenerateurBase(props);
	return {
		...value,
		type,
		energie,
		bienergie: null,
		position: {
			...value.position,
			generateur_collectif: false,
			generateur_multi_batiment: false,
			position_volume_chauffe: true,
			generateur_mixte_id: null,
			reseau_chaleur_id: null,
		},
		signaletique: {
			...value.signaletique,
			label:
				value.signaletique.label === enums.label.flamme_verte
					? enums.label.flamme_verte
					: null,
			chaudiere_murale: null,
			scop: null,
			mode_combustion: null,
			ventouse: null,
			regulation: null,
			rpn: null,
			rpint: null,
			pveilleuse: null,
			qp0: null,
			tfonc30: null,
			tfonc100: null,
		},
	};
}

function mapGenerateurAirChaudBase(
	props: Props,
): Omit<chauffage.generateur.GenerateurAirChaudBase, "energie"> {
	const value = mapGenerateurBase(props);
	return {
		...value,
		type: enums.type.generateur_air_chaud,
		bienergie: null,
		position: {
			...value.position,
			reseau_chaleur_id: null,
			generateur_mixte_id: null,
		},
		signaletique: {
			...value.signaletique,
			scop: null,
			label: null,
			chaudiere_murale: null,
			tfonc30: null,
			tfonc100: null,
		},
	};
}

function mapGenerateurAirChaudCombustion(
	props: Props,
	energie: chauffage.generateur.GenerateurAirChaudCombustion["energie"],
): chauffage.generateur.GenerateurAirChaudCombustion {
	return { ...mapGenerateurAirChaudBase(props), energie };
}

function mapGenerateurAirChaudElectrique(
	props: Props,
): chauffage.generateur.GenerateurAirChaudElectrique {
	const value = mapGenerateurAirChaudBase(props);
	return {
		...value,
		energie: enums.energie.electricite,
		signaletique: {
			...value.signaletique,
			scop: null,
			label: null,
			chaudiere_murale: null,
			mode_combustion: null,
			ventouse: null,
			regulation: null,
			rpn: null,
			rpint: null,
			pveilleuse: null,
			qp0: null,
			tfonc30: null,
			tfonc100: null,
		},
	};
}

function mapRadiateurGaz(
	props: Props,
	energie: chauffage.generateur.RadiateurGaz["energie"],
): chauffage.generateur.RadiateurGaz {
	const value = mapGenerateurBase(props);
	return {
		...value,
		type: enums.type.radiateur_gaz,
		energie,
		bienergie: null,
		position: {
			...value.position,
			generateur_collectif: false,
			generateur_multi_batiment: false,
			position_volume_chauffe: true,
			generateur_mixte_id: null,
			reseau_chaleur_id: null,
		},
		signaletique: {
			...value.signaletique,
			label:
				value.signaletique.label === enums.label.flamme_verte
					? enums.label.flamme_verte
					: null,
			chaudiere_murale: null,
			scop: null,
			mode_combustion: null,
			ventouse: null,
			regulation: null,
			rpn: null,
			rpint: null,
			pveilleuse: null,
			qp0: null,
			tfonc30: null,
			tfonc100: null,
		},
	};
}

function mapEmetteurElectrique(
	props: Props,
	type: chauffage.generateur.EmetteurElectrique["type"],
): chauffage.generateur.EmetteurElectrique {
	const value = mapGenerateurBase(props);
	return {
		...value,
		type,
		energie: enums.energie.electricite,
		bienergie: null,
		position: {
			...value.position,
			generateur_collectif: false,
			generateur_multi_batiment: false,
			position_volume_chauffe: true,
			generateur_mixte_id: null,
			reseau_chaleur_id: null,
		},
		signaletique: {
			...value.signaletique,
			label:
				value.signaletique.label === enums.label.nf_performance
					? enums.label.nf_performance
					: null,
			chaudiere_murale: null,
			scop: null,
			mode_combustion: null,
			regulation: null,
			pveilleuse: null,
			qp0: null,
			rpn: null,
			rpint: null,
			tfonc30: null,
			tfonc100: null,
		},
	};
}

function mapPacBase(
	props: Props,
): Omit<chauffage.generateur.PacBase, "type" | "bienergie"> {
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
			label: null,
		},
	};
}

function mapPacAirAir(props: Props): chauffage.generateur.PacAirAir {
	const value = mapPacBase(props);
	return {
		...value,
		type: chauffage.generateur.Type.enum.pac_air_air,
		bienergie: null,
		position: {
			...value.position,
			generateur_mixte_id: null,
		},
		signaletique: {
			...value.signaletique,
			chaudiere_murale: null,
			mode_combustion: null,
			regulation: null,
			pveilleuse: null,
			qp0: null,
			rpn: null,
			rpint: null,
			tfonc30: null,
			tfonc100: null,
		},
	};
}

function mapPacClassique(
	props: Props,
	type: chauffage.generateur.PacClassique["type"],
): chauffage.generateur.PacClassique {
	const value = mapPacBase(props);
	return {
		...value,
		type,
		bienergie: null,
		signaletique: {
			...value.signaletique,
			chaudiere_murale: null,
			mode_combustion: null,
			regulation: null,
			pveilleuse: null,
			qp0: null,
			rpn: null,
			rpint: null,
			tfonc30: null,
			tfonc100: null,
		},
	};
}

function mapPacHybride(
	props: Props,
	type: chauffage.generateur.PacHybride["type"],
): chauffage.generateur.PacHybride {
	const value = mapPacBase(props);
	return { ...value, type, bienergie: mapBienergie(props) };
}

function mapReseauChaleur(props: Props): chauffage.generateur.ReseauChaleur {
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
			pn: null,
			scop: null,
			chaudiere_murale: null,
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
		},
	};
}

function mapGenerateurCollectifInconnu(
	props: Props,
): chauffage.generateur.GenerateurCollectifInconnu {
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
			pn: null,
			scop: null,
			chaudiere_murale: null,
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
		},
	};
}

function mapID(props: Props): string {
	return resolveId(props.generateur.donnee_entree.reference);
}

function mapDescription(props: Props): string {
	return props.generateur.donnee_entree.description || "Non renseigné";
}

function mapEnergie(props: Props): chauffage.generateur.EnergieChauffage {
	switch (props.generateur.donnee_entree.enum_type_energie_id) {
		case "1":
		case "12":
			return enums.energie.electricite;
		case "2":
			return enums.energie.gaz_naturel;
		case "3":
			return enums.energie.fioul;
		case "4":
			return enums.energie.bois_buche;
		case "5":
			return enums.energie.bois_granule;
		case "6":
		case "7":
			return enums.energie.bois_plaquette;
		case "8":
		case "15":
			return enums.energie.reseau_chaleur;
		case "9":
		case "10":
		case "13":
			return enums.energie.gpl;
		case "11":
		case "14":
			return enums.energie.charbon;
	}
}

/**
 * Valeur par défaut en l'absence d'information : gaz naturel
 */
function mapBienergie(props: Props): chauffage.generateur.Bienergie {
	const chaudiere = matchPACHybridePartieChaudiere(props);
	if (!chaudiere) return common.Energie.enum.gaz_naturel;
	switch (chaudiere.donnee_entree.enum_type_generateur_ch_id) {
		case "148":
		case "149":
			return common.Energie.enum.gaz_naturel;
		case "150":
		case "151":
			return common.Energie.enum.fioul;
		case "152":
		case "153":
			return common.Energie.enum.bois_granule;
		case "154":
		case "155":
		case "156":
			return common.Energie.enum.bois_buche;
		case "157":
		case "158":
		case "159":
			return common.Energie.enum.bois_plaquette;
		case "160":
		case "161":
			return common.Energie.enum.gpl;
		default:
			return common.Energie.enum.gaz_naturel;
	}
}

function mapAnneeInstallation(props: Props): number | null {
	const annee_construction = mapAnneeConstruction(props.input);
	switch (props.generateur.donnee_entree.enum_type_generateur_ch_id) {
		case "75":
			return Math.max(annee_construction, 1969);
		case "76":
			return Math.max(annee_construction, 1975);
		case "55":
		case "62":
		case "69":
		case "120":
			return Math.max(annee_construction, 1977);
		case "77":
		case "85":
		case "127":
			return Math.max(annee_construction, 1980);
		case "86":
		case "94":
		case "128":
		case "136":
			return Math.max(annee_construction, 1985);
		case "20":
		case "21":
		case "22":
		case "23":
			return Math.max(annee_construction, 1989);
		case "78":
		case "87":
		case "129":
			return Math.max(annee_construction, 1990);
		case "56":
		case "63":
		case "70":
		case "121":
			return Math.max(annee_construction, 1994);
		case "88":
		case "91":
		case "95":
		case "130":
		case "133":
		case "137":
			return Math.max(annee_construction, 2000);
		case "57":
		case "64":
		case "71":
		case "122":
			return Math.max(annee_construction, 2003);
		case "24":
		case "25":
		case "26":
		case "27":
			return Math.max(annee_construction, 2004);
		case "50":
		case "53":
			return Math.max(annee_construction, 2005);
		case "32":
		case "33":
		case "34":
		case "35":
			return Math.max(annee_construction, 2006);
		case "1":
		case "4":
		case "8":
		case "12":
		case "16":
			return Math.max(annee_construction, 2007);
		case "44":
		case "48":
		case "140":
			return Math.max(annee_construction, 2011);
		case "58":
		case "65":
		case "72":
		case "123":
			return Math.max(annee_construction, 2012);
		case "2":
		case "5":
		case "9":
		case "13":
		case "17":
		case "145":
		case "162":
		case "165":
		case "168":
			return Math.max(annee_construction, 2014);
		case "79":
		case "81":
		case "83":
		case "89":
		case "92":
		case "96":
		case "131":
		case "134":
		case "138":
		case "148":
		case "150":
		case "160":
			return Math.max(annee_construction, 2015);
		case "6":
		case "10":
		case "14":
		case "18":
		case "146":
		case "163":
		case "166":
		case "169":
			return Math.max(annee_construction, 2016);
		case "36":
		case "37":
		case "38":
		case "39":
		case "59":
		case "66":
		case "124":
		case "154":
		case "157":
			return Math.max(annee_construction, 2017);
		case "45":
		case "60":
		case "67":
		case "73":
		case "125":
		case "152":
		case "155":
		case "158":
			return Math.max(annee_construction, 2019);
		default:
			return null;
	}
}

function mapPosition(props: Props): chauffage.generateur.Position {
	return {
		generateur_multi_batiment: mapGenerateurMultiBatiment(props),
		position_volume_chauffe: mapPositionVolumeChauffe(props),
		generateur_collectif: mapGenerateurCollectif(props),
		generateur_mixte_id: mapGenerateurMixteID(props),
		reseau_chaleur_id: mapReseauChaleurID(props),
	};
}

function mapGenerateurCollectif(
	props: Props,
): chauffage.generateur.Position["generateur_collectif"] {
	if (props.generateur.donnee_entree.enum_lien_generateur_emetteur_id !== "1")
		return false;

	switch (props.installation.donnee_entree.enum_type_installation_id) {
		case "2":
		case "3":
		case "4":
			return true;
		default:
			return false;
	}
}

function mapGenerateurMultiBatiment(
	props: Props,
): chauffage.generateur.Position["generateur_multi_batiment"] {
	switch (props.generateur.donnee_entree.enum_type_generateur_ch_id) {
		case "109":
		case "110":
		case "111":
		case "112":
		case "171":
			return true;
		default:
			return false;
	}
}

function mapPositionVolumeChauffe(
	props: Props,
): chauffage.generateur.Position["position_volume_chauffe"] {
	return props.generateur.donnee_entree.position_volume_chauffe ?? false;
}

/**
 * Deux conventions ADEME coexistent dans le corpus réel pour retrouver le
 * générateur homologue (chauffage ↔ ECS) d'une chaudière mixte :
 *
 * 1. Clé de pairage partagée : les deux générateurs portent la même
 *    valeur dans `reference_generateur_mixte`, distincte de leurs
 *    `reference` propres respectives (constaté sur le corpus réel — voir
 *    `claude/analyse-mapping-errors-ademe-mapper.md` §2.B).
 * 2. Référence croisée directe : `reference_generateur_mixte` d'un côté
 *    vaut littéralement la `reference` propre de l'autre côté (constaté
 *    sur le résidu — voir `claude/rapport-correctifs-known-failures.md` §1).
 *
 * On essaie la convention 1 en premier (majoritaire), puis la convention
 * 2 en repli, avant de considérer la donnée comme réellement incohérente.
 */
function mapGenerateurMixteID(
	props: Props,
): chauffage.generateur.Position["generateur_mixte_id"] {
	const ref = props.generateur.donnee_entree.reference_generateur_mixte;
	if (!ref) return null;

	const generateurs = props.input.logement.installation_ecs_collection.flatMap(
		(inst) => inst.generateur_ecs_collection,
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
		"Générateur ECS mixte introuvable",
	);
}

function mapReseauChaleurID(
	props: Props,
): chauffage.generateur.Position["reseau_chaleur_id"] {
	return "identifiant_reseau_chaleur" in props.generateur.donnee_entree
		? props.generateur.donnee_entree.identifiant_reseau_chaleur || null
		: null;
}

function mapSignaletique(props: Props): chauffage.generateur.Signaletique {
	const chaudiere = matchPACHybridePartieChaudiere(props);
	return {
		pn: mapPn(props),
		chaudiere_murale: mapChaudiereMurale(props),
		label: mapLabel(props),
		scop:
			mapScop(props) ||
			(chaudiere ? mapScop({ ...props, generateur: chaudiere }) : null),
		qp0:
			mapQP0(props) ||
			(chaudiere ? mapQP0({ ...props, generateur: chaudiere }) : null),
		rpn:
			mapRpn(props) ||
			(chaudiere ? mapRpn({ ...props, generateur: chaudiere }) : null),
		rpint:
			mapRpint(props) ||
			(chaudiere ? mapRpint({ ...props, generateur: chaudiere }) : null),
		pveilleuse:
			mapPveilleuse(props) ||
			(chaudiere ? mapPveilleuse({ ...props, generateur: chaudiere }) : null),
		tfonc30:
			mapTfonc30(props) ||
			(chaudiere ? mapTfonc30({ ...props, generateur: chaudiere }) : null),
		tfonc100:
			mapTfonc100(props) ||
			(chaudiere ? mapTfonc100({ ...props, generateur: chaudiere }) : null),
		regulation:
			mapRegulation(props) ??
			(chaudiere ? mapRegulation({ ...props, generateur: chaudiere }) : null),
		ventouse:
			mapVentouse(props) ??
			(chaudiere ? mapVentouse({ ...props, generateur: chaudiere }) : null),
		mode_combustion:
			mapModeCombustion(props) ??
			(chaudiere
				? mapModeCombustion({ ...props, generateur: chaudiere })
				: null),
	};
}

export function mapModeCombustion(
	props: Props,
): chauffage.generateur.Signaletique["mode_combustion"] {
	switch (props.generateur.donnee_entree.enum_type_generateur_ch_id) {
		case "50":
		case "51":
		case "55":
		case "56":
		case "57":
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
		case "68":
		case "69":
		case "70":
		case "71":
		case "72":
		case "73":
		case "74":
		case "75":
		case "76":
		case "77":
		case "78":
		case "79":
		case "80":
		case "85":
		case "86":
		case "87":
		case "88":
		case "89":
		case "90":
		case "109":
		case "110":
		case "111":
		case "112":
		case "113":
		case "114":
		case "115":
		case "116":
		case "119":
		case "120":
		case "121":
		case "122":
		case "123":
		case "124":
		case "125":
		case "126":
		case "127":
		case "128":
		case "129":
		case "130":
		case "131":
		case "132":
		case "140":
		case "141":
		case "152":
		case "153":
		case "154":
		case "155":
		case "156":
		case "157":
		case "158":
		case "159":
		case "171":
			return chauffage.generateur.ModeCombustion.enum.standard;
		case "81":
		case "82":
		case "91":
		case "92":
		case "93":
		case "133":
		case "134":
		case "135":
			return chauffage.generateur.ModeCombustion.enum.basse_temperature;
		case "52":
		case "83":
		case "84":
		case "94":
		case "95":
		case "96":
		case "97":
		case "136":
		case "137":
		case "138":
		case "139":
		case "148":
		case "149":
		case "150":
		case "151":
		case "160":
		case "161":
			return chauffage.generateur.ModeCombustion.enum.condensation;
		default:
			return null;
	}
}

function mapPn(props: Props): chauffage.generateur.Signaletique["pn"] {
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

/**
 * Propriété non couverte dans le modèle ADEME.
 */
function mapChaudiereMurale(props: Props): boolean {
	return (
		null != props.generateur.donnee_intermediaire.pn &&
		props.generateur.donnee_intermediaire.pn < 18
	);
}

function mapLabel(props: Props): chauffage.generateur.Signaletique["label"] {
	switch (props.generateur.donnee_entree.enum_type_generateur_ch_id) {
		case "98":
		case "99":
		case "100":
			return chauffage.generateur.Label.enum.nf_performance;
		case "32":
		case "33":
		case "34":
		case "35":
		case "36":
		case "37":
		case "38":
		case "39":
		case "40":
		case "41":
		case "42":
		case "43":
		case "45":
		case "46":
			return chauffage.generateur.Label.enum.flamme_verte;
		default:
			return null;
	}
}

function mapRegulation(
	props: Props,
): chauffage.generateur.Signaletique["regulation"] {
	return props.generateur.donnee_entree.presence_regulation_combustion ?? null;
}

function mapVentouse(
	props: Props,
): chauffage.generateur.Signaletique["ventouse"] {
	return props.generateur.donnee_entree.presence_ventouse ?? null;
}

function mapRpint(props: Props): chauffage.generateur.Signaletique["rpint"] {
	switch (props.generateur.donnee_entree.enum_methode_saisie_carac_sys_id) {
		case "3":
		case "4":
		case "5":
			return props.generateur.donnee_intermediaire.rpint || null;
		default:
			return null;
	}
}

function mapRpn(props: Props): chauffage.generateur.Signaletique["rpn"] {
	switch (props.generateur.donnee_entree.enum_methode_saisie_carac_sys_id) {
		case "3":
		case "4":
		case "5":
			return props.generateur.donnee_intermediaire.rpn || null;
		default:
			return null;
	}
}

function mapQP0(props: Props): chauffage.generateur.Signaletique["qp0"] {
	switch (props.generateur.donnee_entree.enum_methode_saisie_carac_sys_id) {
		case "4":
		case "5":
			return props.generateur.donnee_intermediaire.qp0 || null;
		default:
			return null;
	}
}

function mapScop(props: Props): chauffage.generateur.Signaletique["scop"] {
	return props.generateur.donnee_entree.enum_methode_saisie_carac_sys_id === "6"
		? props.generateur.donnee_intermediaire.scop || null
		: null;
}

/**
 * Saisie à partir de la plaque signalétique ou d'une documentation technique non couverte par le modèle ADEME.
 */
function mapPveilleuse(
	props: Props,
): chauffage.generateur.Signaletique["pveilleuse"] {
	return props.generateur.donnee_entree.enum_methode_saisie_carac_sys_id === "5"
		? props.generateur.donnee_intermediaire.pveilleuse || null
		: null;
}

function mapTfonc30(
	props: Props,
): chauffage.generateur.Signaletique["tfonc30"] {
	return props.generateur.donnee_entree.enum_methode_saisie_carac_sys_id === "5"
		? props.generateur.donnee_intermediaire.temp_fonc_30 || null
		: null;
}

function mapTfonc100(
	props: Props,
): chauffage.generateur.Signaletique["tfonc100"] {
	return props.generateur.donnee_entree.enum_methode_saisie_carac_sys_id === "5"
		? props.generateur.donnee_intermediaire.temp_fonc_100 || null
		: null;
}

/**
 * Retourne un générateur associé parmi enum_type_generateur_ch_id ∈ [148;161]
 */
function matchPACHybridePartieChaudiere(
	props: Props,
): GenerateurChauffage | null {
	if (!isPACHybridePartiePAC(props.generateur)) return null;

	for (const item of props.installation.generateur_chauffage_collection) {
		if (
			isPACHybridePartieChaudiere(item) &&
			item.donnee_entree.enum_lien_generateur_emetteur_id !==
				props.generateur.donnee_entree.enum_lien_generateur_emetteur_id
		) {
			return item;
		}
	}
	return null;
}
