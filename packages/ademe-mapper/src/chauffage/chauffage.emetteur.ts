import { chauffage } from "@open-dpe-logement/schemas";
import type {
	Context,
	InstallationChauffage,
	EmetteurChauffage,
} from "../context.js";
import { createReference } from "../utils.js";

type Input = {
	value: EmetteurChauffage;
	ctx: Context & { installation: InstallationChauffage };
};

/**
 * Liste des énumérations `enum_type_emission_distribution_id` supportées. Les émetteurs directs sont exclus.
 */
export type SupportTypeEmetteur = Extract<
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

export const supportsEmetteur = (
	value: EmetteurChauffage["donnee_entree"]["enum_type_emission_distribution_id"],
): value is SupportTypeEmetteur => {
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
};

/**
 * Référence unique de l'émetteur utilisée pour assurer le lien avec les systèmes de chauffage associés
 */
export const mapReferenceEmetteur = ({ value, ctx }: Input) =>
	createReference(
		"emetteur",
		ctx.installation.index,
		value.index,
		value.donnee_entree.reference,
	);

/**
 * `null` si l'émetteur d'origine est un émetteur direct ou un émetteur d'air chaud
 */
export const mapEmetteur = ({
	value,
	ctx,
}: Input): chauffage.emetteur.EmetteurSchema | null => {
	const { enum_type_emission_distribution_id } = value.donnee_entree;
	if (!supportsEmetteur(enum_type_emission_distribution_id)) return null;
	const type = mapType(enum_type_emission_distribution_id);

	const base = {
		reference: mapReferenceEmetteur({ value, ctx }),
		description: value.donnee_entree.description ?? "Non renseigné",
		temperature_distribution: mapTemperatureDistribution(value),
		annee_installation: mapAnneeInstallation({ value, ctx }),
	};

	switch (type) {
		case chauffage.emetteur.enums.type.radiateur:
		case chauffage.emetteur.enums.type.radiateur_monotube:
		case chauffage.emetteur.enums.type.radiateur_bitube:
			return {
				...base,
				type,
				robinet_thermostatique: mapRobinetThermostatique(value),
			};

		case chauffage.emetteur.enums.type.plancher_chauffant:
		case chauffage.emetteur.enums.type.plafond_chauffant:
		case chauffage.emetteur.enums.type.autres:
			return { ...base, type };
	}
};

const mapType = (
	value: SupportTypeEmetteur,
): chauffage.emetteur.TypeEmetteur => {
	switch (value) {
		case "11":
		case "12":
		case "13":
		case "14":
		case "43":
			return chauffage.emetteur.enums.type.plancher_chauffant;
		case "15":
		case "16":
		case "17":
		case "18":
		case "44":
			return chauffage.emetteur.enums.type.plafond_chauffant;
		case "24":
		case "25":
		case "26":
		case "27":
		case "28":
		case "29":
		case "30":
		case "31":
			return chauffage.emetteur.enums.type.radiateur_monotube;
		case "32":
		case "33":
		case "34":
		case "35":
		case "36":
		case "37":
		case "38":
		case "39":
			return chauffage.emetteur.enums.type.radiateur_bitube;
		case "41":
			return chauffage.emetteur.enums.type.autres;
		case "45":
			return chauffage.emetteur.enums.type.radiateur;
		case "46":
		case "47":
		case "48":
		case "49":
			return chauffage.emetteur.enums.type.autres;
	}
};

const mapTemperatureDistribution = (
	value: EmetteurChauffage,
): chauffage.emetteur.TemperatureDistribution | null => {
	switch (value.donnee_entree.enum_temp_distribution_ch_id) {
		case "2":
			return chauffage.emetteur.enums.temperatureDistribution.basse;
		case "3":
			return chauffage.emetteur.enums.temperatureDistribution.moyenne;
		case "4":
			return chauffage.emetteur.enums.temperatureDistribution.haute;
	}

	switch (value.donnee_entree.enum_type_emission_distribution_id) {
		case "12":
		case "14":
		case "16":
		case "18":
		case "25":
		case "27":
		case "29":
		case "31":
		case "33":
		case "35":
		case "37":
		case "39":
			return chauffage.emetteur.enums.temperatureDistribution.moyenne;
		case "11":
		case "13":
		case "15":
		case "17":
		case "24":
		case "26":
		case "28":
		case "30":
		case "32":
		case "34":
		case "36":
		case "38":
			return chauffage.emetteur.enums.temperatureDistribution.haute;
		default:
			return null;
	}
};

/**
 * Présence de robinets thermostatiques, déduite du type d'émission ADEME
 * (radiateurs à eau chaude uniquement).
 */
export const mapRobinetThermostatique = (value: EmetteurChauffage): boolean => {
	switch (value.donnee_entree.enum_type_emission_distribution_id) {
		case "28":
		case "29":
		case "30":
		case "31":
		case "36":
		case "37":
		case "38":
		case "39":
			return true;
		case "24":
		case "25":
		case "26":
		case "27":
		case "32":
		case "33":
		case "34":
		case "35":
			return false;
		default:
			return false;
	}
};

const mapAnneeInstallation = ({ value, ctx }: Input): number | null => {
	switch (value.donnee_entree.enum_periode_installation_emetteur_id) {
		case "1":
			return Math.max(1980, ctx.annee_construction);
		case "2":
			return 2000;
		case "3":
			return ctx.annee_visite;
		default:
			return null;
	}
};
