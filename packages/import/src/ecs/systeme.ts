import { ecs } from "@open-dpe-logement/models";
import type { Input, InstallationEcs, GenerateurEcs } from "./types.js";
import { resolveId } from "../common.js";

type Props = {
	input: Input;
	installation: InstallationEcs;
	generateur: GenerateurEcs;
};

export function mapSysteme(props: Props): ecs.systeme.Systeme {
	return {
		id: mapID(props.generateur),
		description: mapDescription(props.generateur),
		generateur_id: mapGenerateurID(props.generateur),
		reseau: reseau.mapReseau(props.installation),
		stockage: stockage.mapStockage(props.generateur),
	};
}

export function mapID(props: GenerateurEcs): ecs.systeme.Systeme["id"] {
	return resolveId(props.donnee_entree.reference);
}

export function mapDescription(
	props: GenerateurEcs,
): ecs.systeme.Systeme["description"] {
	return props.donnee_entree.description ?? "Non renseigné";
}

export function mapGenerateurID(
	props: GenerateurEcs,
): ecs.systeme.Systeme["generateur_id"] {
	return resolveId(props.donnee_entree.reference);
}

export namespace reseau {
	export function mapReseau(
		props: InstallationEcs,
	): ecs.systeme.Systeme["reseau"] {
		return {
			alimentation_contigue: mapAlimentationContigue(props),
			niveaux_desservis: mapNiveauxDesservis(props),
			isolation: mapIsolation(props),
			bouclage: mapBouclage(props),
		};
	}

	export function mapAlimentationContigue(
		props: InstallationEcs,
	): ecs.systeme.Reseau["alimentation_contigue"] {
		switch (props.donnee_entree.tv_rendement_distribution_ecs_id) {
			case 1:
			case 4:
			case 6:
				return true;
			default:
				return false;
		}
	}

	export function mapNiveauxDesservis(
		props: InstallationEcs,
	): ecs.systeme.Reseau["niveaux_desservis"] {
		return props.donnee_entree.nombre_niveau_installation_ecs > 0
			? props.donnee_entree.nombre_niveau_installation_ecs
			: 1;
	}

	export function mapIsolation(
		props: InstallationEcs,
	): ecs.systeme.Reseau["isolation"] {
		return props.donnee_entree.reseau_distribution_isole ?? null;
	}

	export function mapBouclage(
		props: InstallationEcs,
	): ecs.systeme.Reseau["bouclage"] {
		const Enum = ecs.systeme.BouclageReseau.enum;
		switch (props.donnee_entree.enum_bouclage_reseau_ecs_id) {
			case "1":
				return Enum.non_boucle;
			case "2":
				return Enum.boucle;
			case "3":
				return Enum.trace;
			default:
				return null;
		}
	}
}

export namespace stockage {
	export function mapStockage(
		props: GenerateurEcs,
	): ecs.systeme.Systeme["stockage"] {
		const volume = mapVolume(props);
		return volume ? { volume, volume_chauffe: mapVolumeChauffe(props) } : null;
	}

	export function mapVolume(
		props: GenerateurEcs,
	): ecs.systeme.Stockage["volume"] {
		switch (props.donnee_entree.enum_type_stockage_ecs_id) {
			case "3":
				return props.donnee_entree.volume_stockage ?? 0;
			default:
				return 0;
		}
	}

	export function mapVolumeChauffe(
		props: GenerateurEcs,
	): ecs.systeme.Stockage["volume_chauffe"] {
		return props.donnee_entree.position_volume_chauffe_stockage || false;
	}
}
