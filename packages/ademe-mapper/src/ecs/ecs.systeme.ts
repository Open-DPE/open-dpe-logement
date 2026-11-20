import { ecs } from "@open-dpe-logement/schemas";
import type { Context, GenerateurEcs, InstallationEcs } from "../context.js";
import { createReference } from "../utils.js";
import { mapReferenceGenerateur } from "../generateur/generateur.ecs.js";

type Input = {
	value: GenerateurEcs;
	ctx: Context & { installation: InstallationEcs };
};

export const mapSysteme = ({
	value,
	ctx,
}: Input): ecs.systeme.SystemeSchema => ({
	reference: createReference(
		"systeme",
		ctx.installation.index,
		value.index,
		value.donnee_entree.reference,
	),
	description: value.donnee_entree.description ?? "Non renseigné",
	reference_generateur: mapReferenceGenerateur({ value, ctx }),
	reseau: mapReseau(ctx.installation),
	stockage: mapStockage(value),
});

const mapReseau = (val: InstallationEcs): ecs.systeme.ReseauSchema => ({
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

const mapBouclage = (val: InstallationEcs): ecs.systeme.Bouclage | null => {
	switch (val.donnee_entree.enum_bouclage_reseau_ecs_id) {
		case "1":
			return ecs.systeme.enums.bouclage.non_boucle;
		case "2":
			return ecs.systeme.enums.bouclage.boucle;
		case "3":
			return ecs.systeme.enums.bouclage.trace;
		default:
			return null;
	}
};

const mapStockage = (val: GenerateurEcs): ecs.systeme.StockageSchema | null => {
	const volume =
		val.donnee_entree.enum_type_stockage_ecs_id === "3"
			? (val.donnee_entree.volume_stockage ?? 0)
			: 0;

	if (!volume) return null;
	return {
		volume,
		volume_chauffe: val.donnee_entree.position_volume_chauffe_stockage || false,
	};
};
