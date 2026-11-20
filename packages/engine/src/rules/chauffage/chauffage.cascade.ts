import * as s from "@open-dpe-logement/schemas";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";

type Scope = s.chauffage.cascade.Cascade;

const cascade = defineRule({
	titre: "Données calculées de la cascade",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		pn: number;
		pn_1: number;
		pn_2: number;
		prel_1: number;
		prel_2: number;
		priorite: boolean;
	} => ({
		pn: get("chauffage . cascade . pn", scope),
		pn_1: get("chauffage . cascade . pn 1", scope),
		pn_2: get("chauffage . cascade . pn 2", scope),
		prel_1: get("chauffage . cascade . prel 1", scope),
		prel_2: get("chauffage . cascade . prel 2", scope),
		priorite: get("chauffage . cascade . priorite", scope),
	}),
});

const pn = defineRule({
	titre: "Puissance totale de la cascade",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.3"] },
	evaluate: (ctx: Context, { generateurs }: Scope): number =>
		generateurs.reduce(
			(acc, item) => acc + ctx.get("generateur . pn", item),
			0,
		),
});

const pn_1 = defineRule({
	titre: "Puissance du premier générateur de la cascade",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.3"] },
	evaluate: (ctx: Context, scope: Scope): number => {
		const pn_cascade = ctx.get("chauffage . cascade . pn", scope);
		const gen_1 = scope.generateurs[0];
		const gen_2 = scope.generateurs[1];
		const pn_1 = gen_1 ? ctx.get("generateur . pn", gen_1) : 0;
		const pn_2 = gen_2 ? ctx.get("generateur . pn", gen_2) : 0;
		return pn_cascade * (pn_1 / (pn_1 + pn_2));
	},
});

const pn_2 = defineRule({
	titre: "Puissance du second générateur de la cascade",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.3"] },
	evaluate: (ctx: Context, scope: Scope): number => {
		const pn_cascade = ctx.get("chauffage . cascade . pn", scope);
		const gen_1 = scope.generateurs[0];
		const gen_2 = scope.generateurs[1];
		const pn_1 = gen_1 ? ctx.get("generateur . pn", gen_1) : 0;
		const pn_2 = gen_2 ? ctx.get("generateur . pn", gen_2) : 0;
		return pn_cascade * (pn_2 / (pn_1 + pn_2));
	},
});

const prel_1 = defineRule({
	titre: "Puissance relative du premier générateur de la cascade",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.3"] },
	evaluate: (ctx: Context, scope: Scope): number => {
		const pn_1 = ctx.get("chauffage . cascade . pn 1", scope);
		const pn_2 = ctx.get("chauffage . cascade . pn 2", scope);
		return pn_1 / (pn_1 + pn_2);
	},
});

const prel_2 = defineRule({
	titre: "Puissance relative du second générateur de la cascade",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.3"] },
	evaluate: (ctx: Context, scope: Scope): number => {
		const pn_1 = ctx.get("chauffage . cascade . pn 1", scope);
		const pn_2 = ctx.get("chauffage . cascade . pn 2", scope);
		return pn_2 / (pn_1 + pn_2);
	},
});

const priorite = defineRule({
	titre: "Priorité du premier générateur de la cascade",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.3"] },
	evaluate: (ctx: Context, scope: Scope): boolean => scope.priorite ?? true,
});

export default {
	"chauffage . cascade": cascade,
	"chauffage . cascade . pn": pn,
	"chauffage . cascade . pn 1": pn_1,
	"chauffage . cascade . pn 2": pn_2,
	"chauffage . cascade . prel 1": prel_1,
	"chauffage . cascade . prel 2": prel_2,
	"chauffage . cascade . priorite": priorite,
};
