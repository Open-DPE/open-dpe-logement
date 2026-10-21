import { refroidissement } from "@open-dpe-logement/schemas";
import type { Input } from "./types.js";
import { mapGenerateur } from "./generateur.js";
import { mapInstallation } from "./installation.js";

export function mapRefroidissement(
	input: Input,
): refroidissement.Refroidissement {
	return {
		generateurs: input.logement.climatisation_collection.map((climatisation) =>
			mapGenerateur({ input, climatisation }),
		),
		installations: input.logement.climatisation_collection.map(
			(climatisation) => mapInstallation(climatisation),
		),
	};
}
