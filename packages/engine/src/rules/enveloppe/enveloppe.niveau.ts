import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";

import { Inertie } from "@open-dpe-logement/schemas/enveloppe";
import type { Niveau } from "@open-dpe-logement/schemas/enveloppe/niveau";
import { Inertie as InertieParoi } from "@open-dpe-logement/schemas/enveloppe/paroi";

export type Scope = Niveau;

const niveau = defineRule({
	titre: "Données calculées du niveau",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		inertie: Inertie;
	} => ({
		inertie: get("enveloppe . niveau . inertie", scope),
	}),
});

const inertie = defineRule({
	titre: "Inertie",
	sources: [
		{ texte: "3CL-DPE 2021", sections: ["§7.4"] },
		{
			texte: "Guide à l'attention des diagnostiqueurs",
			sections: ["XI Zoom sur l'inertie du bâtiment"],
		},
	],
	evaluate: (ctx: Context, scope: Scope): Inertie => {
		const values = [
			scope.inertie_paroi_verticale ?? InertieParoi.legere,
			scope.inertie_plancher_haut ?? InertieParoi.legere,
			scope.inertie_plancher_bas ?? InertieParoi.lourde,
		];

		const n = values.filter((item) => item === InertieParoi.lourde).length;

		if (n === 3) return Inertie.tres_lourde;
		else if (n === 2) return Inertie.lourde;
		else if (n === 1) return Inertie.moyenne;
		else return Inertie.legere;
	},
});

export default {
	"enveloppe . niveau": niveau,
	"enveloppe . niveau . inertie": inertie,
};
