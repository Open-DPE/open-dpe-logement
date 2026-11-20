import * as s from "@open-dpe-logement/schemas";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";

import {
	mergePerformances,
	totalise,
	createParMois,
} from "../../mecanisms/index.js";

import type {
	Consommation,
	Totalise,
	ParMois,
	Performance,
} from "../../types.js";

export type Scope = s.refroidissement.systeme.Systeme & {
	installation: s.refroidissement.installation.Installation;
};

const systeme = defineRule({
	titre: "Données calculées du système de refroidissement",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		cef: Performance;
		cep: Performance;
		eges: Performance;
		cfr: number;
		caux: number;
		caux_dist: number;
		bfr: Totalise<ParMois<number>>;
		rdim: number;
	} => ({
		cef: get("refroidissement . systeme . cef", scope),
		cep: get("refroidissement . systeme . cep", scope),
		eges: get("refroidissement . systeme . eges", scope),
		cfr: get("refroidissement . systeme . cfr", scope),
		caux: get("refroidissement . systeme . caux", scope),
		caux_dist: get("refroidissement . systeme . caux . dist", scope),
		bfr: get("refroidissement . systeme . bfr", scope),
		rdim: get("refroidissement . systeme . rdim", scope),
	}),
});

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("refroidissement . systeme . consommations", scope).map((c) =>
				get("cef", c),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("refroidissement . systeme . consommations", scope).map((c) =>
				get("cep", c),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("refroidissement . systeme . consommations", scope).map((c) =>
				get("eges", c),
			),
		),
});

const consommations = defineRule({
	titre: "Liste des consommations",
	export: false,
	evaluate: ({ get }: Context, scope: Scope): Consommation[] => [
		{
			usage: s.common.Usage.refroidissement,
			usage_enr: s.common.UsageElectricite.refroidissement,
			energie: scope.generateur.energie,
			cef: get("refroidissement . systeme . cfr", scope),
			identifiant_reseau: s.generateur.isReseauUrbain(scope.generateur)
				? scope.generateur.position.reseau_urbain_id
				: null,
		},
		{
			usage: s.common.Usage.auxiliaires,
			usage_enr: s.common.UsageElectricite.auxiliaires_distribution,
			energie: s.common.Energie.electricite,
			cef: get("refroidissement . systeme . caux . dist", scope),
		},
	],
});

const cfr = defineRule({
	titre: "Consommation de froid",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§10.3"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const bfr = get("refroidissement . systeme . bfr", scope).total;
		const eer = get("generateur . eer", scope.generateur);
		return 0.9 * (bfr / eer);
	},
});

const caux = defineRule({
	titre: "Consommation des auxiliaires",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2", "§17.2.2.4"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/38" },
	],
	evaluate: (ctx: Context, scope: Scope): number => 0,
});

const caux_dist = defineRule({
	titre: "Consommation des auxiliaires de distribution",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2", "§17.2.2.4"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/38" },
	],
	evaluate: (ctx: Context, scope: Scope): number => 0,
});

const bfr = defineRule({
	titre: "Besoins de refroidissement proratisés",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§10.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/54" },
	],
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const { installation } = scope;
		const bfr = get("refroidissement . installation . bfr", installation);
		const rdim = get("refroidissement . systeme . rdim", scope);
		return totalise(createParMois((m) => bfr[m] * rdim));
	},
});

const rdim = defineRule({
	titre: "Ratio de dimensionnement",
	source: { texte: "3CL-DPE 2021", sections: ["§10.3"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/54" },
	],
	evaluate: (ctx: Context, { installation }: Scope): number =>
		1 / installation.systemes.length,
});

export default {
	"refroidissement . systeme": systeme,
	"refroidissement . systeme . cef": cef,
	"refroidissement . systeme . cep": cep,
	"refroidissement . systeme . eges": eges,
	"refroidissement . systeme . consommations": consommations,
	"refroidissement . systeme . cfr": cfr,
	"refroidissement . systeme . caux": caux,
	"refroidissement . systeme . caux . dist": caux_dist,
	"refroidissement . systeme . bfr": bfr,
	"refroidissement . systeme . rdim": rdim,
};
