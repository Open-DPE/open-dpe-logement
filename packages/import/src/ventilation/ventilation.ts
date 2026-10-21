import { ventilation } from "@open-dpe-logement/models";
import type { Input } from "./types.js";
import { mapInstallation } from "./installation.js";

export function mapVentilation(input: Input): ventilation.Ventilation {
	return {
		installations: input.logement.ventilation_collection.map((ventilation) =>
			mapInstallation({ input, ventilation }),
		),
	};
}
