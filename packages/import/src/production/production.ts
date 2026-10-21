import { production } from "@open-dpe-logement/models";
import { mapPanneauPhotovoltaique } from "./panneau-photovoltaique.js";
import type { Input } from "./types.js";

export function mapProduction(props: Input): production.Production {
	const collection =
		props.logement?.production_elec_enr?.panneaux_pv_collection ?? [];

	return {
		panneaux_photovoltaiques: collection.map((panneau_pv) =>
			mapPanneauPhotovoltaique(panneau_pv),
		),
	};
}
