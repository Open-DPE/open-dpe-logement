import type { Context, GenerateurEcs, InstallationEcs } from "../context.js";
import { createReference } from "../utils.js";
import { mapReferenceGenerateur } from "../generateur/generateur.ecs.js";

import {
	type SystemeDto,
	type ReseauDto,
	Bouclage,
} from "@open-dpe-logement/schemas/ecs/systeme";

type Input = {
	value: GenerateurEcs;
	ctx: Context & { installation: InstallationEcs };
};

export const mapSysteme = ({ value, ctx }: Input): SystemeDto => ({
	reference: createReference(
		"systeme",
		ctx.installation.index,
		value.index,
		value.donnee_entree.reference,
	),
	description: value.donnee_entree.description ?? "Non renseigné",
	reference_generateur: mapReferenceGenerateur({ value, ctx }),
	reseau: mapReseau(ctx.installation),
});

const mapReseau = (val: InstallationEcs): ReseauDto => ({
	alimentation_contigue: mapAlimentationContigue(val),
	bouclage: mapBouclage(val),
	isolation: val.donnee_entree.reseau_distribution_isole ?? null,
	niveaux_desservis:
		val.donnee_entree.nombre_niveau_installation_ecs > 0
			? val.donnee_entree.nombre_niveau_installation_ecs
			: 1,
});

const mapAlimentationContigue = (val: InstallationEcs): boolean => {
	switch (val.donnee_entree.tv_rendement_distribution_ecs_id) {
		case 1:
		case 4:
		case 6:
			return true;
		default:
			return false;
	}
};

const mapBouclage = (val: InstallationEcs): Bouclage | null => {
	switch (val.donnee_entree.enum_bouclage_reseau_ecs_id) {
		case "1":
			return Bouclage.non_boucle;
		case "2":
			return Bouclage.boucle;
		case "3":
			return Bouclage.trace;
		default:
			return null;
	}
};
