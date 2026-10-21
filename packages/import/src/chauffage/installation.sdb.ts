import { chauffage } from "@open-dpe-logement/schemas";

import type {
	Input,
	EmetteurChauffage,
	GenerateurChauffage,
	InstallationChauffage,
} from "./types.js";

import * as systeme from "./systeme.js";
import { resolveId } from "../common.js";

type Props = {
	input: Input;
	installation: InstallationChauffage;
};

/**
 * Reconstitution des installations appoints électrique dans la salle de bain.
 */
export function mapInstallationSdb(
	props: Props,
): chauffage.installation.Installation | null {
	if (fetchEmetteurs(props).length === 0) return null;

	const { installation } = props;

	return {
		id: resolveId(`sdb:${installation.donnee_entree.reference}`),
		description: "Salle de bain",
		surface: mapSurface(props),
		comptage_individuel: mapComptageIndividuel(props),
		solaire_thermique: null,
		systemes: fetchGenerateurs(props)
			.map((generateur) => systeme.mapSysteme({ ...props, generateur }))
			.filter((systeme) => systeme !== null),
	};
}

function mapSurface(props: Props): number {
	const max = 0.1 * props.installation.donnee_entree.surface_chauffee;
	const value = fetchEmetteurs(props).reduce(
		(acc, emetteur) => acc + emetteur.donnee_entree.surface_chauffee,
		0,
	);
	return value ? Math.min(value, max) : max;
}

function mapComptageIndividuel(props: Props): boolean {
	return fetchEmetteurs(props).some((emetteur) => {
		switch (emetteur.donnee_entree.tv_intermittence_id) {
			case 170:
			case 171:
			case 172:
			case 173:
			case 174:
			case 175:
			case 176:
			case 177:
			case 178:
			case 179:
			case 180:
			case 181:
			case 182:
			case 183:
			case 184:
			case 185:
			case 186:
			case 187:
			case 188:
				return true;
			default:
				return false;
		}
	});
}
function fetchEmetteurs(props: Props): EmetteurChauffage[] {
	return props.installation.emetteur_chauffage_collection.filter(
		({ donnee_entree }) =>
			donnee_entree.enum_lien_generateur_emetteur_id === "3",
	);
}

function fetchGenerateurs(props: Props): GenerateurChauffage[] {
	return props.installation.generateur_chauffage_collection.filter(
		({ donnee_entree }) =>
			donnee_entree.enum_lien_generateur_emetteur_id === "3",
	);
}
