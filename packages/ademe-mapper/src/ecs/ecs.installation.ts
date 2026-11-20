import { ecs } from "@open-dpe-logement/schemas";
import type { Context, InstallationEcs } from "../context.js";
import { createReference } from "../utils.js";
import { mapSysteme } from "./ecs.systeme.js";

type Input = { value: InstallationEcs; ctx: Context };

export const mapInstallation = ({
	value,
	ctx,
}: Input): ecs.installation.InstallationSchema => ({
	reference: createReference(
		"installation",
		value.index,
		value.donnee_entree.reference,
	),
	description: value.donnee_entree.description ?? "Non renseigné",
	surface: value.donnee_entree.surface_habitable,
	solaire_thermique: mapSolaireThermique({ value, ctx }),
	systemes: value.generateur_ecs_collection.map((item, index) =>
		mapSysteme({
			value: { ...item, index },
			ctx: { ...ctx, installation: value },
		}),
	),
});

const mapSolaireThermique = ({
	value,
	ctx,
}: Input): ecs.installation.SolaireThermiqueSchema | null => {
	const usage = mapUsageSolaire(value);
	if (!usage) return null;
	return {
		usage,
		annee_installation: mapAnneeInstallationSolaire({ value, ctx }),
		fecs: value.donnee_entree.fecs_saisi || null,
	};
};

const mapUsageSolaire = (
	value: InstallationEcs,
): ecs.installation.UsageSolaire | null => {
	switch (value.donnee_entree.enum_type_installation_solaire_id) {
		case "2":
		case "3":
			return ecs.installation.enums.usageSolaire.ecs;
		case "4":
			return ecs.installation.enums.usageSolaire.chauffage_ecs;
		default:
			return null;
	}
};

const mapAnneeInstallationSolaire = ({ value, ctx }: Input): number | null => {
	switch (value.donnee_entree.enum_type_installation_solaire_id) {
		case "3":
			return ctx.annee_visite;
		default:
			return null;
	}
};
