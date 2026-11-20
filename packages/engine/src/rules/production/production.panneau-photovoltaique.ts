import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { totalise, createParMois } from "../../mecanisms/index.js";
import type { Totalise, ParMois } from "../../types.js";

import {
	Orientation,
	type PanneauPhotovoltaique,
} from "@open-dpe-logement/schemas/production/panneau-photovoltaique";

export type Scope = PanneauPhotovoltaique;

const panneau_photovoltaique = defineRule({
	titre: "Données calculées du panneau photovoltaïque",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		ppv: Totalise<ParMois<number>>;
		kpv: number;
		spv: number;
	} => ({
		ppv: get("production . panneau photovoltaique . ppv", scope),
		kpv: get("production . panneau photovoltaique . kpv", scope),
		spv: get("production . panneau photovoltaique . spv", scope),
	}),
});

const ppv = defineRule({
	titre: "Production photovoltaïque",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const epv = get("production . epv");
		const kpv = get("production . panneau photovoltaique . kpv", scope);
		const spv = get("production . panneau photovoltaique . spv", scope);
		const rp = scope.installation_collective ? get("diagnostic . rp") : 1;
		return totalise(
			createParMois((m) => kpv * spv * 0.17 * epv[m] * 0.86 * rp),
		);
	},
});

const kpv = defineRule({
	titre: "Coefficient de pondération par rapport à l'orientation optimale",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/42" },
	],
	evaluate: (ctx: Context, { orientation, inclinaison }: Scope): number => {
		switch (orientation) {
			case Orientation.est:
			case Orientation.ouest:
				if (inclinaison <= 15) return 1;
				if (inclinaison <= 45) return 0.96;
				if (inclinaison <= 75) return 0.83;
				return 0.59;
			case Orientation.sud_est:
			case Orientation.sud_ouest:
				if (inclinaison <= 15) return 1;
				if (inclinaison <= 45) return 1.03;
				if (inclinaison <= 75) return 0.94;
				return 0.71;
			case Orientation.sud:
				if (inclinaison <= 15) return 1;
				if (inclinaison <= 45) return 1.07;
				if (inclinaison <= 75) return 0.97;
				return 0.73;
			default:
				return 0;
		}
	},
});

const spv = defineRule({
	titre: "Surface des panneaux photovoltaïques",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: (ctx: Context, { surface, modules }: Scope): number =>
		surface ?? modules * 1.6,
});

export default {
	"production . panneau photovoltaique": panneau_photovoltaique,
	"production . panneau photovoltaique . ppv": ppv,
	"production . panneau photovoltaique . kpv": kpv,
	"production . panneau photovoltaique . spv": spv,
};
