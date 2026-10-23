import { abaques } from "@open-dpe-logement/engine-abaques";
import * as models from "@open-dpe-logement/schemas";
import type * as climat from "../../climat/formulas.js";
import { ValeurForfaitaireError } from "../../temp/errors.js";
import { type PanneauPhotovoltaiqueInput } from "./input.js";

/**
 * @returns Production du panneau photovoltaïque en kWh/mois
 */
export function calcule_ppv(
	props: Pick<PanneauPhotovoltaiqueInput, "surface_pv"> & {
		kpv: ReturnType<typeof calcule_kpv>;
		epv: ReturnType<typeof climat.calcule_epv>;
	},
): models.ParMois<number> {
	const { surface_pv, kpv } = props;
	return models.common.createParMois(
		(mois) => kpv * surface_pv * 0.17 * props.epv[mois] * 0.86,
	);
}

/**
 * @see abaques.production.kpv
 * @throws {ValeurForfaitaireError}
 * @returns Coefficient de pondération prenant en compte l'altération par rapport à l'orientation optimale du panneau photovoltaïque
 */
export function calcule_kpv(
	props: Pick<PanneauPhotovoltaiqueInput, "orientation_pv" | "inclinaison_pv">,
): number {
	const abaque = abaques.production.kpv;
	const match = abaque.search(props, abaque.load()).at(0);
	if (!match) throw new ValeurForfaitaireError(props);
	return match.kpv;
}
