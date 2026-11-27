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

import {
	Usage,
	UsageElectricite,
	Energie,
} from "@open-dpe-logement/schemas/common";

import type { Installation } from "@open-dpe-logement/schemas/refroidissement/installation";
import type { Systeme } from "@open-dpe-logement/schemas/refroidissement/systeme";
import { isReseauUrbain } from "@open-dpe-logement/schemas/generateur";

/**
 * Système et son installation. Le générateur se restreint par le générique
 * de `@open-dpe-logement/schemas` (ex. `Scope<Systeme<ReseauUrbain>>`).
 */
export type Scope<T extends Systeme = Systeme> = T & {
	installation: Installation;
};

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("refroidissement . systeme . consommations", scope).map((c) =>
				evalue("cef", c),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("refroidissement . systeme . consommations", scope).map((c) =>
				evalue("cep", c),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("refroidissement . systeme . consommations", scope).map((c) =>
				evalue("eges", c),
			),
		),
});

const consommations = defineRule({
	titre: "Liste des consommations",
	export: false,
	formule: ({ evalue }: Context, scope: Scope): Consommation[] => [
		{
			usage: Usage.refroidissement,
			usage_enr: UsageElectricite.refroidissement,
			energie: scope.generateur.energie,
			cef: evalue("refroidissement . systeme . cfr", scope),
			identifiant_reseau: isReseauUrbain(scope.generateur)
				? scope.generateur.position.reseau_urbain_id
				: null,
		},
		{
			usage: Usage.auxiliaires,
			usage_enr: UsageElectricite.auxiliaires_distribution,
			energie: Energie.electricite,
			cef: evalue("refroidissement . systeme . caux . dist", scope),
		},
	],
});

const cfr = defineRule({
	titre: "Consommation de froid",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§10.3"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const bfr = evalue("refroidissement . systeme . bfr", scope).total;
		const eer = evalue("refroidissement . generateur . eer", scope.generateur);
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
	formule: (ctx: Context, scope: Scope): number => 0,
});

const caux_dist = defineRule({
	titre: "Consommation des auxiliaires de distribution",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2", "§17.2.2.4"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/38" },
	],
	formule: (ctx: Context, scope: Scope): number => 0,
});

const bfr = defineRule({
	titre: "Besoins de refroidissement proratisés",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§10.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/54" },
	],
	formule: ({ evalue }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const { installation } = scope;
		const bfr = evalue("refroidissement . installation . bfr", installation);
		const rdim = evalue("refroidissement . systeme . rdim", scope);
		return totalise(createParMois((m) => bfr[m] * rdim));
	},
});

const rdim = defineRule({
	titre: "Ratio de dimensionnement",
	source: { texte: "3CL-DPE 2021", sections: ["§10.3"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/54" },
	],
	formule: (ctx: Context, { installation }: Scope): number =>
		1 / installation.systemes.length,
});

export default {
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
