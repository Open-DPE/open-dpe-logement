import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";

import type {
	Consommation,
	Totalise,
	ParMois,
	Performance,
} from "../../types.js";

import {
	mergePerformances,
	totalise,
	createParMois,
	mergeParMois,
} from "../../mecanisms/index.js";

import {
	Usage,
	UsageElectricite,
	Energie,
} from "@open-dpe-logement/schemas/common";

import type { Installation } from "@open-dpe-logement/schemas/ecs/installation";
import { type Systeme, Bouclage } from "@open-dpe-logement/schemas/ecs/systeme";
import {
	isPacHybride,
	isChaudiereElectrique,
	isChauffeEauElectrique,
	isReseauUrbain,
	Label,
} from "@open-dpe-logement/schemas/generateur";

/**
 * Système et son installation. Le générateur se restreint par le générique
 * de `@open-dpe-logement/schemas` (ex. `Scope<Systeme<ChauffeEauThermodynamique>>`).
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
			...evalue("ecs . systeme . consommations", scope).map((c) =>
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
			...evalue("ecs . systeme . consommations", scope).map((c) =>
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
			...evalue("ecs . systeme . consommations", scope).map((c) =>
				evalue("eges", c),
			),
		),
});

const consommations = defineRule({
	titre: "Liste des consommations",
	export: false,
	formule: ({ evalue }: Context, scope: Scope): Consommation[] => [
		{
			usage: Usage.ecs,
			usage_enr: UsageElectricite.ecs,
			energie:
				isPacHybride(scope.generateur) &&
				evalue("generateur . usages", scope.generateur).includes(
					Usage.chauffage,
				)
					? scope.generateur.bienergie
					: evalue("generateur . energie", scope.generateur),
			cef: evalue("ecs . systeme . cecs", scope),
			identifiant_reseau: isReseauUrbain(scope.generateur)
				? scope.generateur.position.reseau_urbain_id
				: null,
		},
		{
			usage: Usage.auxiliaires,
			usage_enr: UsageElectricite.ecs,
			energie: Energie.electricite,
			cef: evalue("ecs . systeme . caux . gen", scope),
		},
		{
			usage: Usage.auxiliaires,
			usage_enr: UsageElectricite.auxiliaires_distribution,
			energie: Energie.electricite,
			cef: evalue("ecs . systeme . caux . dist", scope),
		},
	],
});

const becs = defineRule({
	titre: "Besoins d'eau chaude sanitaire proratisés",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§11.1"] },
	formule: ({ evalue }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const becs = evalue("ecs . installation . becs", scope.installation);
		const rdim = evalue("ecs . systeme . rdim", scope);
		return totalise(createParMois((m) => becs[m] * rdim));
	},
});

const cecs = defineRule({
	titre: "Consommation d'eau chaude sanitaire",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§11.2", "§11.3"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const fecs = evalue("ecs . installation . fecs", scope.installation);
		const iecs = evalue("ecs . systeme . iecs", scope);
		const becs = evalue("ecs . systeme . becs", scope).total;
		return becs * (1 - fecs) * iecs;
	},
});

const caux = defineRule({
	titre: "Consommation des auxiliaires",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1", "§15.2.3"] },
	formule: ({ evalue }: Context, scope: Scope): number =>
		evalue("ecs . systeme . caux . gen", scope) +
		evalue("ecs . systeme . caux . dist", scope),
});

const caux_gen = defineRule({
	titre: "Consommation des auxiliaires de génération",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const pn = evalue("generateur . pn", scope.generateur);
		const paux = evalue("generateur . paux", scope.generateur);
		const becs = evalue("ecs . systeme . becs", scope).total;
		return ((paux / 1000) * becs) / pn;
	},
});

const caux_dist = defineRule({
	titre: "Consommation des auxiliaires de distribution",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (!scope.generateur.position.generateur_collectif) return 0;
		const qcirb = evalue("ecs . systeme . qcirb", scope).total;
		const qtrac = evalue("ecs . systeme . qtrac", scope);
		return (qcirb + qtrac) / 1000;
	},
});

const rdim = defineRule({
	titre: "Ratio de dimensionnement",
	source: { texte: "3CL-DPE 2021", sections: ["§11.4"] },
	formule: (ctx: Context, { installation }: Scope): number => {
		const n = installation.systemes.length;
		return n ? 1 / n : 0;
	},
});

const qdw = defineRule({
	titre: "Pertes de distribution",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	formule: ({ evalue }: Context, scope: Scope): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				evalue("ecs . systeme . qdw ind vc", scope),
				evalue("ecs . systeme . qdw col vc", scope),
				evalue("ecs . systeme . qdw col hvc", scope),
			),
		),
});

const qdw_ind_vc = defineRule({
	titre: "Pertes de distribution individuelle en volume chauffé",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	formule: ({ evalue }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const becs = evalue("ecs . systeme . becs", scope);
		const { surface } = scope.installation;
		const lvc = 0.2 * surface;
		return totalise(
			createParMois((m) => ((0.5 * lvc) / surface) * (becs[m] * 1000)),
		);
	},
});

const qdw_col_vc = defineRule({
	titre: "Pertes de distribution collective en volume chauffé",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	formule: ({ evalue }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const becs = evalue("ecs . systeme . becs", scope);
		return totalise(
			createParMois((m) =>
				scope.generateur.position.generateur_collectif
					? becs[m] * 1000 * 0.112
					: 0,
			),
		);
	},
});

const qdw_col_hvc = defineRule({
	titre: "Pertes de distribution collective hors volume chauffé",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	formule: ({ evalue }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const becs = evalue("ecs . systeme . becs", scope);
		return totalise(
			createParMois((m) =>
				scope.generateur.position.generateur_collectif
					? becs[m] * 1000 * 0.028
					: 0,
			),
		);
	},
});

const qcirb = defineRule({
	titre: "Consommation du circulateur de bouclage",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	formule: ({ evalue }: Context, scope: Scope): Totalise<ParMois<number>> => {
		if (!scope.generateur.position.generateur_collectif)
			return totalise(createParMois(() => 0));

		switch (scope.reseau.bouclage) {
			case Bouclage.boucle: {
				const { surface: sh } = scope.installation;
				const { niveaux_desservis: niveaux } = scope.reseau;
				const rp = evalue("diagnostic . rp");
				const nj = evalue("ecs . nj");
				const qdw = evalue("ecs . systeme . qdw", scope);
				const lb = 4 * Math.sqrt(sh / niveaux) + 6 * (niveaux - 0.5);
				const delta_pb = 0.2 * lb + 10;
				return totalise(
					createParMois((m) => {
						const nh = nj[m] * 24;
						const nh_puisage = nj[m] * 5;
						const phyd =
							((qdw[m] / rp / (5.815 * nh_puisage)) * delta_pb) / 3.6;
						const eff_circb = phyd ** 0.324 / 15.3;
						const pcircb = Math.max(20, phyd / eff_circb);
						// Consommation de l'immeuble, ramenée au logement par rp (§15.2.3)
						return (nh_puisage * pcircb + (nh - nh_puisage) * 20) * rp;
					}),
				);
			}
			default:
				return { ...createParMois(() => 0), total: 0 };
		}
	},
});

const qtrac = defineRule({
	titre: "Consommation du traçeur",
	unite: "Wh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	formule: ({ evalue }: Context, scope: Scope): number => {
		switch (scope.reseau.bouclage) {
			case Bouclage.trace: {
				const becs = evalue("ecs . systeme . becs", scope).total;
				return becs * 1000 * 0.14;
			}
			default:
				return 0;
		}
	},
});

const iecs = defineRule({
	titre: "Inverse du rendement global",
	source: { texte: "3CL-DPE 2021", sections: ["§11.2"] },
	formule: ({ evalue }: Context, scope: Scope): number =>
		1 /
		(evalue("ecs . systeme . rd", scope) *
			evalue("ecs . generateur . rg", scope.generateur) *
			evalue("ecs . systeme . rs", scope) *
			evalue("ecs . systeme . rgs", scope)),
});

const rd = defineRule({
	titre: "Rendement de distribution",
	source: { texte: "3CL-DPE 2021", sections: ["§11.5"] },
	formule: (ctx: Context, { reseau, generateur }: Scope): number => {
		if (generateur.position.generateur_collectif) {
			if (!reseau.isolation) return reseau.alimentation_contigue ? 0.28 : 0.26;
			switch (reseau.bouclage) {
				case Bouclage.trace:
					return 0.83;
				default:
					return reseau.alimentation_contigue ? 0.55 : 0.52;
			}
		}
		return generateur.position.position_volume_chauffe
			? reseau.alimentation_contigue
				? 0.93
				: 0.87
			: 0.83;
	},
});

const rs = defineRule({
	titre: "Rendement de stockage",
	source: { texte: "3CL-DPE 2021", sections: ["§11.6.3", "§14", "§14.2"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const { generateur } = scope;
		switch (true) {
			case null === generateur.stockage:
				return 1;

			case isChaudiereElectrique(generateur): {
				const becs = evalue("ecs . generateur . becs", generateur).total * 1000;
				const qgw = evalue("ecs . generateur . qgw", generateur);
				const rd = evalue("ecs . systeme . rd", scope);
				return 1 / (1 + (qgw * rd) / becs);
			}
			case isChauffeEauElectrique(generateur): {
				const becs = evalue("ecs . generateur . becs", generateur).total * 1000;
				const qgw = evalue("ecs . generateur . qgw", generateur);
				const rd = evalue("ecs . systeme . rd", scope);
				return generateur.stockage.ballon_vertical &&
					generateur.signaletique.label === Label.ne_performance_c
					? 1.08 / (1 + (qgw * rd) / becs)
					: 1 / (1 + (qgw * rd) / becs);
			}
			default:
				return 1;
		}
	},
});

const rgs = defineRule({
	titre: "Rendement de génération et de stockage",
	source: { texte: "3CL-DPE 2021", sections: ["§14", "§14.2"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const { generateur, reseau } = scope;
		switch (true) {
			case isReseauUrbain(generateur):
			case generateur.position.generateur_multi_batiment:
				return reseau.isolation ? 0.9 : 0.75;
			default:
				return evalue("ecs . generateur . rgs", generateur);
		}
	},
});

export default {
	"ecs . systeme . cef": cef,
	"ecs . systeme . cep": cep,
	"ecs . systeme . eges": eges,
	"ecs . systeme . consommations": consommations,
	"ecs . systeme . becs": becs,
	"ecs . systeme . cecs": cecs,
	"ecs . systeme . caux": caux,
	"ecs . systeme . caux . gen": caux_gen,
	"ecs . systeme . caux . dist": caux_dist,
	"ecs . systeme . rdim": rdim,
	"ecs . systeme . qdw": qdw,
	"ecs . systeme . qdw ind vc": qdw_ind_vc,
	"ecs . systeme . qdw col vc": qdw_col_vc,
	"ecs . systeme . qdw col hvc": qdw_col_hvc,
	"ecs . systeme . qcirb": qcirb,
	"ecs . systeme . qtrac": qtrac,
	"ecs . systeme . iecs": iecs,
	"ecs . systeme . rd": rd,
	"ecs . systeme . rs": rs,
	"ecs . systeme . rgs": rgs,
};
