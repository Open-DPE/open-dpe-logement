import { type InstallationDto } from "@open-dpe-logement/schemas/refroidissement/installation";
import type { Context, Climatisation } from "../context.js";
import { createReference } from "../utils.js";
import { mapSysteme } from "./refroidissement.systeme.js";

type Input = { value: Climatisation; ctx: Context };

export const mapInstallation = ({ value, ctx }: Input): InstallationDto => ({
	reference: createReference(
		"installation",
		value.index,
		value.donnee_entree.reference,
	),
	description: value.donnee_entree.description ?? "Non renseigné",
	surface: value.donnee_entree.surface_clim,
	systemes: [mapSysteme({ value, ctx })],
});
