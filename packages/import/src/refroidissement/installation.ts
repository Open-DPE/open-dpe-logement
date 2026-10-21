import { refroidissement } from "@open-dpe-logement/models";
import type { Climatisation } from "./types.js";
import { resolveId } from "../common.js";

export function mapInstallation(
	props: Climatisation,
): refroidissement.installation.Installation {
	return {
		id: mapID(props),
		description: mapDescription(props),
		surface: mapSurface(props),
		systemes: mapSystemes(props),
	};
}

function mapID(
	props: Climatisation,
): refroidissement.installation.Installation["id"] {
	return resolveId(props.donnee_entree.reference);
}

function mapDescription(
	props: Climatisation,
): refroidissement.installation.Installation["description"] {
	return props.donnee_entree.description ?? "Non renseigné";
}

function mapSurface(
	props: Climatisation,
): refroidissement.installation.Installation["surface"] {
	return props.donnee_entree.surface_clim;
}

function mapSystemes(
	props: Climatisation,
): refroidissement.installation.Installation["systemes"] {
	return [{ generateur_id: resolveId(props.donnee_entree.reference) }];
}
