import type { EmetteurChauffage } from "../context.js";
import { TypeDistribution } from "@open-dpe-logement/schemas/chauffage/systeme";

/**
 * Type de distribution d'un émetteur ADEME. `null` pour une émission directe
 * (générateur et émetteur confondus : système divisé) et pour un émetteur non
 * répertorié, dont la distribution dépend du générateur
 * (cf. `isEmetteurNonRepertorie`).
 * 
 * Le type de distribution aéraulique est confirmé par l'analyse de `tv_rendement_distribution_ch`
 */
export const mapTypeDistributionEmetteur = (
	value: EmetteurChauffage,
): TypeDistribution | null => {
	switch (value.donnee_entree.enum_type_emission_distribution_id) {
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
		case "43":
		case "44":
		case "45":
		case "46":
		case "47":
		case "48":
		case "49":
			return TypeDistribution.hydraulique;
		// Soufflage d'air chaud
		case "5":
		case "42":
			return TypeDistribution.aeraulique;
		default:
			return null;
	}
};

/** « Autres équipements » : ni le type d'émetteur ni la distribution ne sont connus. */
export const isEmetteurNonRepertorie = (value: EmetteurChauffage): boolean =>
	value.donnee_entree.enum_type_emission_distribution_id === "41";
