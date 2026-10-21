import { ecs } from "@open-dpe-logement/schemas";
import type { Input, InstallationEcs, GenerateurEcs } from "./types.js";
import { resolveId } from "../common.js";

type Props = {
	input: Input;
	installation: InstallationEcs;
	generateur: GenerateurEcs;
};

export function mapSysteme(props: Props): ecs.systeme.Systeme {
	return {
		id: resolveId(props.generateur.donnee_entree.reference),
		description: props.generateur.donnee_entree.description ?? "Non renseigné",
		generateur_id: resolveId(props.generateur.donnee_entree.reference),
		reseau: mapReseau(props),
		stockage: mapStockage(props),
	};
}

function mapReseau(props: Props): ecs.systeme.Systeme["reseau"] {
	const { installation } = props;
	return {
		alimentation_contigue: mapAlimentationContigue(props),
		bouclage: mapBouclage(props),
		isolation: installation.donnee_entree.reseau_distribution_isole ?? null,
		niveaux_desservis:
			installation.donnee_entree.nombre_niveau_installation_ecs > 0
				? installation.donnee_entree.nombre_niveau_installation_ecs
				: 1,
	};
}

function mapAlimentationContigue(
	props: Props,
): ecs.systeme.Reseau["alimentation_contigue"] {
	switch (props.installation.donnee_entree.tv_rendement_distribution_ecs_id) {
		case 1:
		case 4:
		case 6:
			return true;
		default:
			return false;
	}
}

function mapBouclage(props: Props): ecs.systeme.Reseau["bouclage"] {
	switch (props.installation.donnee_entree.enum_bouclage_reseau_ecs_id) {
		case "1":
			return ecs.systeme.BouclageReseau.enum.non_boucle;
		case "2":
			return ecs.systeme.BouclageReseau.enum.boucle;
		case "3":
			return ecs.systeme.BouclageReseau.enum.trace;
		default:
			return null;
	}
}

function mapStockage(props: Props): ecs.systeme.Systeme["stockage"] {
	const { generateur } = props;
	const volume = mapVolume(props);
	return volume ? { volume, volume_chauffe: mapVolumeChauffe(props) } : null;
}

function mapVolume(props: Props): ecs.systeme.Stockage["volume"] {
	return props.generateur.donnee_entree.enum_type_stockage_ecs_id === "3"
		? (props.generateur.donnee_entree.volume_stockage ?? 0)
		: 0;
}

function mapVolumeChauffe(
	props: Props,
): ecs.systeme.Stockage["volume_chauffe"] {
	return (
		props.generateur.donnee_entree.position_volume_chauffe_stockage || false
	);
}
