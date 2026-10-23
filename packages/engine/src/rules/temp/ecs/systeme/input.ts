import * as models from "@open-dpe-logement/schemas";
import {
	set_type_generateur,
	set_energie_generateur,
} from "../generateur/input.js";

export type SystemeInput = {
	type_generateur: models.ecs.generateur.TypeGenerateur;
	energie_generateur: models.ecs.generateur.EnergieEcs;
	position_chauffe_eau: models.ecs.generateur.PositionChauffeEau | null;
	label_generateur: models.ecs.generateur.LabelGenerateur | null;
	reseau_chaleur_id: string | null;
	nombre_systemes: number;
	surface_installation: number;
	installation_collective: boolean;
	bouclage_reseau: models.ecs.systeme.BouclageReseau | null;
	isolation_reseau: boolean | null;
	niveaux_desservis_reseau: number;
	alimentation_contigue: boolean | null;
	production_volume_habitable: boolean;
};

export function create_input(props: {
	systeme: models.ecs.systeme.Systeme;
	diagnostic: models.diagnostic.Diagnostic;
}): SystemeInput {
	const { systeme, diagnostic } = props;

	const generateur = models.ecs.findGenerateur(
		systeme.generateur_id,
		diagnostic.ecs,
	);

	const installation = models.ecs.findInstallationBySysteme(
		systeme.id,
		diagnostic.ecs,
	);

	return {
		type_generateur: set_type_generateur({ type_generateur: generateur.type }),
		energie_generateur: set_energie_generateur({
			energie_generateur: generateur.energie,
		}),
		position_chauffe_eau: generateur.position.position_chauffe_eau,
		label_generateur: generateur.signaletique.label,
		reseau_chaleur_id: generateur.position.reseau_chaleur_id,
		nombre_systemes: installation.systemes.length,
		surface_installation: installation.surface,
		installation_collective: installation.installation_collective,
		bouclage_reseau: set_bouclage_reseau({
			bouclage_reseau: systeme.reseau.bouclage,
		}),
		isolation_reseau: set_isolation_reseau({
			isolation_reseau: systeme.reseau.isolation,
		}),
		niveaux_desservis_reseau: systeme.reseau.niveaux_desservis,
		alimentation_contigue: systeme.reseau.alimentation_contigue,
		production_volume_habitable: generateur.position.position_volume_chauffe,
	};
}

/**
 * @param props.bouclage_reseau : Bouclage du réseau de distribution d'eau chaude sanitaire saisi
 * @returns Bouclage du réseau de distribution d'eau chaude sanitaire retenu
 */
export function set_bouclage_reseau(props: {
	bouclage_reseau: models.ecs.systeme.BouclageReseau | null;
}): models.ecs.systeme.BouclageReseau {
	const { bouclage_reseau } = props;
	return bouclage_reseau ?? models.ecs.systeme.BouclageReseau.enum.non_boucle;
}

/**
 * @param props.isolation_reseau : Isolation du réseau de distribution d'eau chaude sanitaire saisie
 * @returns Isolation du réseau de distribution d'eau chaude sanitaire retenue
 */
export function set_isolation_reseau(props: {
	isolation_reseau: boolean | null;
}): boolean {
	const { isolation_reseau } = props;
	return isolation_reseau ?? false;
}
