import { ventilation } from "@open-dpe-logement/schemas";
import type { Input } from "./types.js";
import { mapInstallation } from "./installation.js";

export function mapVentilation(input: Input): ventilation.Ventilation {
	return {
		installations: input.logement.ventilation_collection.map((ventilation) =>
			mapInstallation({ input, ventilation }),
		),
	};
}
