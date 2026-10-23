import type {
	PanneauPhotovoltaique,
	PanneauPhotovoltaiquePerformance,
} from "../../src/production/panneau-photovoltaique/types.js";

export const PANNEAU_PHOTOVOLTAIQUE: PanneauPhotovoltaique = {
	id: "4f0b1c2a-0000-4000-8000-000000000301",
	description: "Panneaux photovoltaïques en toiture",
	orientation: "sud",
	inclinaison: 30,
	modules: 12,
	surface: 20,
	installation_collective: false,
};

export const withPerformance = (
	value: PanneauPhotovoltaique,
): PanneauPhotovoltaiquePerformance => ({
	...value,
	data: {
		kpv: 0.9,
		ppv: 3000,
		spv: 20,
	},
});
