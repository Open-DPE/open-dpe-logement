import { ecs } from "@open-dpe-logement/schemas";
import type { Input, InstallationEcs } from "./types.js";
import { mapAnneeEtablissement, resolveId } from "../common.js";
import * as systeme from "./systeme.js";

type Props = {
	input: Input;
	installation: InstallationEcs;
};

export function mapInstallation(props: Props): ecs.installation.Installation {
	const { installation } = props;
	return {
		id: resolveId(installation.donnee_entree.reference),
		description: installation.donnee_entree.description ?? "Non renseigné",
		surface: installation.donnee_entree.surface_habitable,
		solaire_thermique: mapSolaireThermique(props),
		systemes: props.installation.generateur_ecs_collection.map((item) =>
			systeme.mapSysteme({
				input: props.input,
				installation: props.installation,
				generateur: item,
			}),
		),
	};
}

function mapSolaireThermique(
	props: Props,
): ecs.installation.SolaireThermique | null {
	const { installation } = props;
	const usage = mapUsageSolaire(props.installation);
	if (!usage) return null;
	return {
		usage,
		annee_installation: mapAnneeInstallationSolaire(props),
		fecs: installation.donnee_entree.fecs_saisi || null,
	};
}

function mapUsageSolaire(
	props: InstallationEcs,
): ecs.installation.SolaireThermique["usage"] | null {
	const Enum = ecs.installation.UsageSolaire.enum;
	switch (props.donnee_entree.enum_type_installation_solaire_id) {
		case "2":
		case "3":
			return Enum.ecs;
		case "4":
			return Enum.chauffage_ecs;
		default:
			return null;
	}
}

function mapAnneeInstallationSolaire(
	props: Props,
): ecs.installation.SolaireThermique["annee_installation"] | null {
	switch (props.installation.donnee_entree.enum_type_installation_solaire_id) {
		case "3":
			return mapAnneeEtablissement(props.input);
		default:
			return null;
	}
}
