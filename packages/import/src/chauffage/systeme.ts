import { chauffage } from "@open-dpe-logement/schemas";
import type {
	Input,
	EmetteurChauffage,
	GenerateurChauffage,
	InstallationChauffage,
} from "./types.js";
import { resolveId } from "../common.js";
import { supportsGenerateur, supportsEmetteur } from "./common.js";

type Props = {
	input: Input;
	generateur: GenerateurChauffage;
	installation: InstallationChauffage;
};

export function mapSysteme(props: Props): chauffage.systeme.Systeme | null {
	if (
		!supportsGenerateur(
			props.generateur.donnee_entree.enum_type_generateur_ch_id,
		)
	)
		return null;

	const value = {
		id: resolveId(props.generateur.donnee_entree.reference),
		description: props.generateur.donnee_entree.description ?? "Non renseigné",
		regulation: fetchEmetteurs(props).some(
			({ donnee_entree }) => donnee_entree.enum_type_regulation_id === "2",
		),
		programmation: mapProgrammation(props),
		generateur_id: resolveId(props.generateur.donnee_entree.reference),
	};

	const type_distribution = mapTypeDistribution(props);
	switch (type_distribution) {
		case chauffage.systeme.TypeDistribution.enum.hydraulique:
		case chauffage.systeme.TypeDistribution.enum.aeraulique:
			return {
				...value,
				type: chauffage.TypeChauffage.enum.central,
				reseau: mapReseau(props, type_distribution),
			};

		case null:
			return {
				...value,
				type: chauffage.TypeChauffage.enum.divise,
				reseau: null,
			};
	}
}

function mapProgrammation(
	props: Props,
): chauffage.systeme.Systeme["programmation"] {
	for (const emetteur of fetchEmetteurs(props)) {
		switch (emetteur.donnee_entree.enum_equipement_intermittence_id) {
			case "1":
				return chauffage.systeme.TypeProgrammation.enum.absent;
			case "2":
				return chauffage.systeme.TypeProgrammation.enum
					.central_sans_minimum_temperature;
			case "3":
				return chauffage.systeme.TypeProgrammation.enum
					.central_avec_minimum_temperature;
			case "4":
				return chauffage.systeme.TypeProgrammation.enum
					.terminal_avec_minimum_temperature;
			case "5":
				return chauffage.systeme.TypeProgrammation.enum
					.terminal_avec_minimum_temperature_detection_presence;
			case "6":
				return chauffage.systeme.TypeProgrammation.enum
					.central_collectif_sans_detection_presence;
			case "7":
				return chauffage.systeme.TypeProgrammation.enum
					.central_collectif_avec_detection_presence;
		}
	}
	return chauffage.systeme.TypeProgrammation.enum.absent;
}

function mapReseau(
	props: Props,
	type_distribution: chauffage.systeme.TypeDistribution,
): chauffage.systeme.Reseau {
	const value = {
		fluide_frigorigene: mapFluideFrigorigene(props),
		circulateur_externe: mapCirculateurExterne(props),
		temperature_distribution: mapTemperatureDistribution(props),
		niveaux_desservis: mapNiveauxDesservis(props),
		isolation: mapIsolation(props),
		emissions: mapEmissions(props),
	};

	switch (type_distribution) {
		case chauffage.systeme.TypeDistribution.enum.hydraulique:
			return { ...value, type_distribution };
		case chauffage.systeme.TypeDistribution.enum.aeraulique:
			return {
				...value,
				type_distribution,
				temperature_distribution: null,
				circulateur_externe: null,
				emissions: [],
			};
	}
}

/**
 * Type de distribution déduit des émetteurs liés au générateur
 * (`enum_type_emission_distribution_id`), `null` en l'absence de réseau
 * (émission directe).
 */
function mapTypeDistribution(
	props: Props,
): chauffage.systeme.TypeDistribution | null {
	for (const emetteur of fetchEmetteurs(props)) {
		switch (emetteur.donnee_entree.enum_type_emission_distribution_id) {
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
				return chauffage.systeme.TypeDistribution.enum.hydraulique;
			// Soufflage d'air chaud
			case "5":
			case "42":
				return chauffage.systeme.TypeDistribution.enum.aeraulique;
			default:
				continue;
		}
	}
	return null;
}

function mapFluideFrigorigene(props: Props): boolean {
	for (const emetteur of fetchEmetteurs(props)) {
		switch (emetteur.donnee_entree.enum_type_emission_distribution_id) {
			case "42":
			case "43":
			case "44":
			case "45":
				return true;
			default:
				continue;
		}
	}
	return false;
}

function mapCirculateurExterne(props: Props): boolean {
	switch (props.installation.donnee_entree.enum_type_installation_id) {
		case "1":
			return false;
		case "2":
		case "3":
		case "4":
			return true;
	}
}

function mapTemperatureDistribution(
	props: Props,
): chauffage.TemperatureDistribution | null {
	let values = fetchEmetteurs(props)
		.map((emetteur) => emetteur.donnee_entree.enum_temp_distribution_ch_id)
		.filter((value) => value !== null && value !== undefined);

	values = Array.from(new Set(values));

	switch (true) {
		case values.includes("4"):
			return chauffage.TemperatureDistribution.enum.haute;
		case values.includes("3"):
			return chauffage.TemperatureDistribution.enum.moyenne;
		case values.includes("2"):
			return chauffage.TemperatureDistribution.enum.basse;
		default:
			return null;
	}
}

function mapNiveauxDesservis(props: Props): number {
	return props.installation.donnee_entree.nombre_niveau_installation_ch > 0
		? props.installation.donnee_entree.nombre_niveau_installation_ch
		: 1;
}

function mapIsolation(props: Props): boolean | null {
	for (const emetteur of fetchEmetteurs(props)) {
		if (null != emetteur.donnee_entree.reseau_distribution_isole) {
			return emetteur.donnee_entree.reseau_distribution_isole;
		}
	}
	return null;
}

function mapEmissions(props: Props): chauffage.systeme.Emission[] {
	return fetchEmetteurs(props)
		.filter((emetteur) =>
			supportsEmetteur(
				emetteur.donnee_entree.enum_type_emission_distribution_id,
			),
		)
		.map((emetteur) => ({
			emetteur_id: resolveId(emetteur.donnee_entree.reference),
		}));
}

function fetchEmetteurs(props: Props): EmetteurChauffage[] {
	return props.installation.emetteur_chauffage_collection.filter(
		(emetteur) =>
			emetteur.donnee_entree.enum_lien_generateur_emetteur_id ===
			props.generateur.donnee_entree.enum_lien_generateur_emetteur_id,
	);
}
