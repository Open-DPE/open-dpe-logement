import { common, production } from "@open-dpe-logement/schemas";
import { type Context } from "../../core.js";
import { find } from "../../tables/filter.js";

type Props = {
	context: Context;
	scope: production.panneauPhotovoltaique.PanneauPhotovoltaique;
};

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

function epv(props: Props): ParMois<number> {
	const { context } = props;
	const { epv } = find(context.tables["production . epv"], {
		zone_climatique: context.get("climat . zone climatique"),
	});
}

function kpv(props: Props): number {
	const { context, scope } = props;
	const { kpv } = find(context.tables["production . kpv"], {
		orientation_pv: scope.orientation,
		inclinaison_pv: scope.inclinaison,
	});
	return kpv;
}

function spv(props: Props): number {
	return props.scope.surface || props.scope.modules * 1.6;
}

export default {
	"production . panneau photovoltaique . kpv": kpv,
	"production . panneau photovoltaique . spv": spv,
};
