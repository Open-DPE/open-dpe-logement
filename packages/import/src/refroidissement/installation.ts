import { refroidissement } from "@open-dpe-logement/schemas";
import type { Climatisation } from "./types.js";
import { resolveId } from "../common.js";

export function mapInstallation(
	props: Climatisation,
): refroidissement.installation.Installation {
	return {
		id: resolveId(props.donnee_entree.reference),
		description: props.donnee_entree.description ?? "Non renseigné",
		surface: props.donnee_entree.surface_clim,
		systemes: [{ generateur_id: resolveId(props.donnee_entree.reference) }],
	};
}
