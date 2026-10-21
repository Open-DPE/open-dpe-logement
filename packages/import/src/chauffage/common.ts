import type { GenerateurChauffage, EmetteurChauffage } from "./types.js";

/**
 * Partie PAC d'une PAC Hybride si enum_type_generateur_ch_id ∈ [145;147] ∪ [162;170]
 */
export function isPACHybridePartiePAC(props: GenerateurChauffage): boolean {
	switch (props.donnee_entree.enum_type_generateur_ch_id) {
		case "145":
		case "146":
		case "147":
		case "162":
		case "163":
		case "164":
		case "165":
		case "166":
		case "167":
		case "168":
		case "169":
		case "170":
			return true;
		default:
			return false;
	}
}

/**
 * Partie Chaudière d'une PAC Hybride si enum_type_generateur_ch_id ∈ [148;161]
 */
export function isPACHybridePartieChaudiere(
	props: GenerateurChauffage,
): boolean {
	switch (props.donnee_entree.enum_type_generateur_ch_id) {
		case "148":
		case "149":
		case "150":
		case "151":
		case "152":
		case "153":
		case "154":
		case "155":
		case "156":
		case "157":
		case "158":
		case "159":
		case "160":
		case "161":
			return true;
		default:
			return false;
	}
}

/**
 * Exclusion des générateurs de type PAC hybride partie chaudière
 */
type SupportTypeGenerateur = Exclude<
	GenerateurChauffage["donnee_entree"]["enum_type_generateur_ch_id"],
	| "148"
	| "149"
	| "150"
	| "151"
	| "152"
	| "153"
	| "154"
	| "155"
	| "156"
	| "157"
	| "158"
	| "159"
	| "160"
	| "161"
>;

export function supportsGenerateur(
	value: GenerateurChauffage["donnee_entree"]["enum_type_generateur_ch_id"],
): value is SupportTypeGenerateur {
	switch (value) {
		case "148":
		case "149":
		case "150":
		case "151":
		case "152":
		case "153":
		case "154":
		case "155":
		case "156":
		case "157":
		case "158":
		case "159":
		case "160":
		case "161":
			return false;
		default:
			return true;
	}
}

/**
 * Éxlusion des émetteurs directs
 */
type SupportTypeEmetteur = Extract<
	EmetteurChauffage["donnee_entree"]["enum_type_emission_distribution_id"],
	| "11"
	| "12"
	| "13"
	| "14"
	| "43"
	| "15"
	| "16"
	| "17"
	| "18"
	| "44"
	| "24"
	| "25"
	| "26"
	| "27"
	| "28"
	| "29"
	| "30"
	| "31"
	| "32"
	| "33"
	| "34"
	| "35"
	| "36"
	| "37"
	| "38"
	| "39"
	| "41"
	| "45"
	| "46"
	| "47"
	| "48"
	| "49"
>;

export function supportsEmetteur(
	value: EmetteurChauffage["donnee_entree"]["enum_type_emission_distribution_id"],
): value is SupportTypeEmetteur {
	switch (value) {
		// Emission directe
		case "1":
		case "2":
		case "3":
		case "4":
		case "5":
		case "6":
		case "7":
		case "8":
		case "9":
		case "10":
		case "19":
		case "20":
		case "21":
		case "22":
		case "23":
		case "40":
		case "42":
		case "50":
			return false;
		case "11":
		case "12":
		case "13":
		case "14":
		case "15":
		case "16":
		case "17":
		case "18":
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
		case "41":
		case "43":
		case "44":
		case "45":
		case "46":
		case "47":
		case "48":
		case "49":
			return true;
	}
}
