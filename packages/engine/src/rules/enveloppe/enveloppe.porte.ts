import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { TypeVitrage } from "@open-dpe-logement/schemas/enveloppe/paroi";
import {
	type Porte,
	MateriauMenuiserie,
} from "@open-dpe-logement/schemas/enveloppe/porte";

export type Scope = Porte;

const porte = defineRule({
	titre: "Données calculées de la porte",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		dp: number;
		u: number;
		b: number;
		aiu: number;
		isolation: boolean;
	} => ({
		dp: get("enveloppe . porte . dp", scope),
		u: get("enveloppe . porte . u", scope),
		b: get("enveloppe . paroi . b", scope),
		aiu: get("enveloppe . paroi . aiu", scope),
		isolation: get("enveloppe . paroi . isolation", scope),
	}),
});

const dp = defineRule({
	titre: "Déperditions thermiques de la porte",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§3"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const u = get("enveloppe . porte . u", scope);
		const sdep = scope.position.surface;
		const b = get("enveloppe . paroi . b", scope);
		return sdep * b * u;
	},
});

const u = defineRule({
	titre: "Coefficient de transmission thermique de la porte",
	unite: "W/(m²·K)",
	source: { texte: "3CL-DPE 2021", sections: ["§3.3.4"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	evaluate: (ctx: Context, scope: Scope): number => {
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
	"enveloppe . porte": porte,
	"enveloppe . porte . dp": dp,
	"enveloppe . porte . u": u,
};
