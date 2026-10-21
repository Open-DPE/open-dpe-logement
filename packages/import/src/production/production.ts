import { production } from "@open-dpe-logement/schemas";
import { mapPanneauPhotovoltaique } from "./panneau-photovoltaique.js";
import type { Input } from "./types.js";

export function mapProduction(props: Input): production.Production {
	return {
		panneaux_photovoltaiques: (
			props.logement?.production_elec_enr?.panneaux_pv_collection ?? []
		).map((panneau_pv) => mapPanneauPhotovoltaique(panneau_pv)),
	};
}
