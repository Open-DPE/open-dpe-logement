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
	sdb: chauffage.installation.Installation | null;
};

export function mapInstallation(
	props: Props,
): chauffage.installation.Installation {
	const { installation } = props;
	return {
		id: resolveId(installation.donnee_entree.reference),
		description: installation.donnee_entree.description ?? "Non renseigné",
		//Déduction de la surface chauffée de l'éventuelle installation d'appoint électrique dans la salle de bain.
		surface: props.sdb
			? installation.donnee_entree.surface_chauffee - props.sdb.surface
			: installation.donnee_entree.surface_chauffee,
		comptage_individuel: mapComptageIndividuel(props),
		solaire_thermique: mapSolaireThermique(props),
		systemes: fetchGenerateurs(props)
			.map((generateur) => systeme.mapSysteme({ ...props, generateur }))
			.filter((systeme) => systeme !== null),
	};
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

function mapSolaireThermique(
	props: Props,
): chauffage.installation.SolaireThermique | null {
	switch (props.installation.donnee_entree.enum_cfg_installation_ch_id) {
		case "2":
		case "7":
			return {
				usage: chauffage.installation.UsageSolaire.enum.chauffage,
				annee_installation: null,
				fch: props.installation.donnee_entree.fch_saisi || null,
			};

		default:
			return null;
	}
}

function fetchEmetteurs(props: Props): EmetteurChauffage[] {
	return props.installation.emetteur_chauffage_collection.filter(
		(emetteur) =>
			emetteur.donnee_entree.enum_lien_generateur_emetteur_id !== "3",
	);
}

function fetchGenerateurs(props: Props): GenerateurChauffage[] {
	return props.installation.generateur_chauffage_collection.filter(
		(generateur) =>
			generateur.donnee_entree.enum_lien_generateur_emetteur_id !== "3",
	);
}
