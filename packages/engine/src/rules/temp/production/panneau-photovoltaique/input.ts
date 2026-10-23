import * as models from "@open-dpe-logement/schemas";

type PanneauPhotovoltaique =
	models.production.panneauPhotovoltaique.PanneauPhotovoltaique;

export type PanneauPhotovoltaiqueInput = {
	surface_pv: ReturnType<typeof set_surface>;
	orientation_pv: models.common.Orientation;
	inclinaison_pv: number;
};

export function create_input(props: {
	panneau_photovoltaique: PanneauPhotovoltaique;
}): PanneauPhotovoltaiqueInput {
	const { panneau_photovoltaique } = props;
	return {
		surface_pv: set_surface({
			surface: panneau_photovoltaique.surface,
			modules: panneau_photovoltaique.modules,
		}),
		orientation_pv: panneau_photovoltaique.orientation,
		inclinaison_pv: panneau_photovoltaique.inclinaison,
	};
}

/**
 * @returns Surface du panneau photovoltaïque en m²
 */
export function set_surface(props: {
	surface: PanneauPhotovoltaique["surface"];
	modules: PanneauPhotovoltaique["modules"];
}): number {
	const { surface, modules } = props;
	return surface ? surface * modules : 1.6 * modules;
}
