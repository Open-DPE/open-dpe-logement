import type { Installation } from "@open-dpe-logement/schemas/refroidissement/installation";
import { Energie } from "@open-dpe-logement/schemas/common";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import type { Totalise, ParMois, Performance } from "../../types.js";
import type { Scope as ScopeSysteme } from "./refroidissement.systeme.js";

import {
	mergePerformances,
	totalise,
	createParMois,
} from "../../mecanisms/index.js";

export type Scope = Installation;

const installation = defineRule({
	titre: "Données calculées de l'installation de refroidissement",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		cef: Performance;
		cep: Performance;
		eges: Performance;
		bfr: Totalise<ParMois<number>>;
		cfr: number;
		cfr_elec: number;
		caux: number;
		caux_dist: number;
		rdim: number;
	} => ({
		cef: get("refroidissement . installation . cef", scope),
		cep: get("refroidissement . installation . cep", scope),
		eges: get("refroidissement . installation . eges", scope),
		bfr: get("refroidissement . installation . bfr", scope),
		cfr: get("refroidissement . installation . cfr", scope),
		cfr_elec: get("refroidissement . installation . cfr . elec", scope),
		caux: get("refroidissement . installation . caux", scope),
		caux_dist: get("refroidissement . installation . caux . dist", scope),
		rdim: get("refroidissement . installation . rdim", scope),
	}),
});

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("refroidissement . installation . systemes", scope).map((item) =>
				get("refroidissement . systeme . cef", item),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("refroidissement . installation . systemes", scope).map((item) =>
				get("refroidissement . systeme . cep", item),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("refroidissement . installation . systemes", scope).map((item) =>
				get("refroidissement . systeme . eges", item),
			),
		),
});

const bfr = defineRule({
	titre: "Besoins de refroidissement proratisés",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§10.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/54" },
	],
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const bfr = get("refroidissement . bfr");
		const rdim = get("refroidissement . installation . rdim", scope);
		const ratio_couverture = get("refroidissement . ratio couverture");
		return totalise(createParMois((m) => bfr[m] * ratio_couverture * rdim));
	},
});

const cfr = defineRule({
	titre: "Consommation de froid",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§10.3"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("refroidissement . installation . systemes", scope).reduce(
			(acc, item) => acc + get("refroidissement . systeme . cfr", item),
			0,
		),
});

const cfr_elec = defineRule({
	titre: "Consommation électrique de froid",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("refroidissement . installation . systemes", scope)
			.filter((item) => item.generateur.energie === Energie.electricite)
			.reduce(
				(acc, item) => acc + get("refroidissement . systeme . cfr", item),
				0,
			),
});

const caux = defineRule({
	titre: "Consommations des auxiliaires de refroidissement",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2", "§17.2.2.4"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("refroidissement . installation . systemes", scope).reduce(
			(acc, item) => acc + get("refroidissement . systeme . caux", item),
			0,
		),
});

const caux_dist = defineRule({
	titre: "Consommations des auxiliaires de distribution de refroidissement",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2", "§17.2.2.4"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("refroidissement . installation . systemes", scope).reduce(
			(acc, item) => acc + get("refroidissement . systeme . caux . dist", item),
			0,
		),
});

const rdim = defineRule({
	titre: "Ratio de dimensionnement",
	source: { texte: "3CL-DPE 2021", sections: ["§10.3"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/54" },
	],
	evaluate: ({ get }: Context, { surface }: Scope): number =>
		surface / get("refroidissement . surface refroidie"),
});

const systemes = defineRule({
	titre: "Systèmes de refroidissement",
	prive: true,
	evaluate: (ctx: Context, scope: Scope): ScopeSysteme[] =>
		scope.systemes.map((item) => ({ ...item, installation: scope })),
});

export default {
	"refroidissement . installation": installation,
	"refroidissement . installation . cef": cef,
	"refroidissement . installation . cep": cep,
	"refroidissement . installation . eges": eges,
	"refroidissement . installation . bfr": bfr,
	"refroidissement . installation . cfr": cfr,
	"refroidissement . installation . cfr . elec": cfr_elec,
	"refroidissement . installation . caux": caux,
	"refroidissement . installation . caux . dist": caux_dist,
	"refroidissement . installation . rdim": rdim,
	"refroidissement . installation . systemes": systemes,
};
