import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { TypeVitrage } from "@open-dpe-logement/schemas/enveloppe/paroi";
import {
	type Porte,
	MateriauMenuiserie,
} from "@open-dpe-logement/schemas/enveloppe/porte";

export type Scope = Porte;

const dp = defineRule({
	titre: "Déperditions thermiques de la porte",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const u = evalue("enveloppe . porte . u", scope);
		const sdep = scope.position.surface;
		const b = evalue("enveloppe . paroi . b", scope);
		return Math.max(0, sdep * b * u);
	},
});

const sdep = defineRule({
	titre: "Surface déperditive",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	formule: ({ evalue }: Context, scope: Scope): number =>
		evalue("enveloppe . porte . dp", scope) > 0 ? scope.position.surface : 0,
});

const u = defineRule({
	titre: "Coefficient de transmission thermique de la porte",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.3.4"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	formule: (ctx: Context, scope: Scope): number => {
		if (scope.u) return scope.u;
		if (scope.position.sas) return 1.5;
		if (scope.isolation && !scope.vitrage) return 1.5;

		const tauxVitrage = scope.vitrage
			? scope.vitrage.surface / scope.position.surface
			: 0;

		switch (scope.materiau) {
			case MateriauMenuiserie.metal: {
				if (!scope.vitrage) return 5.8;
				switch (scope.vitrage.type) {
					case TypeVitrage.double_vitrage:
					case TypeVitrage.triple_vitrage:
						if (scope.isolation) return 1.5;
						return tauxVitrage < 0.3 ? 5.5 : 4.8;
					default:
						return 5.8;
				}
			}
			default: {
				if (!scope.vitrage) return 3.5;
				switch (scope.vitrage.type) {
					case TypeVitrage.double_vitrage:
					case TypeVitrage.triple_vitrage:
						return scope.isolation ? 1.5 : 3.3;
					default:
						return tauxVitrage < 0.3 ? 4 : 4.5;
				}
			}
		}
	},
});

export default {
	"enveloppe . porte . dp": dp,
	"enveloppe . porte . sdep": sdep,
	"enveloppe . porte . u": u,
};
