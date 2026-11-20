import * as s from "@open-dpe-logement/schemas";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";

import {
	Usage,
	UsageElectricite,
	Energie,
} from "@open-dpe-logement/schemas/common";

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

export type Scope = s.ecs.systeme.Systeme & {
	installation: s.ecs.installation.Installation;
};

const systeme = defineRule({
	titre: "Données calculées du système d'eau chaude sanitaire",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		cef: Performance;
		cep: Performance;
		eges: Performance;
		becs: Totalise<ParMois<number>>;
		cecs: number;
		caux: number;
		caux_gen: number;
		caux_dist: number;
		rdim: number;
		qdw: Totalise<ParMois<number>>;
		qdw_ind_vc: Totalise<ParMois<number>>;
		qdw_col_vc: Totalise<ParMois<number>>;
		qdw_col_hvc: Totalise<ParMois<number>>;
		qcirb: Totalise<ParMois<number>>;
		qtrac: number;
		iecs: number;
		rd: number;
		rs: number;
		rgs: number;
	} => ({
		cef: get("ecs . systeme . cef", scope),
		cep: get("ecs . systeme . cep", scope),
		eges: get("ecs . systeme . eges", scope),
		becs: get("ecs . systeme . becs", scope),
		cecs: get("ecs . systeme . cecs", scope),
		caux: get("ecs . systeme . caux", scope),
		caux_gen: get("ecs . systeme . caux . gen", scope),
		caux_dist: get("ecs . systeme . caux . dist", scope),
		rdim: get("ecs . systeme . rdim", scope),
		qdw: get("ecs . systeme . qdw", scope),
		qdw_ind_vc: get("ecs . systeme . qdw ind vc", scope),
		qdw_col_vc: get("ecs . systeme . qdw col vc", scope),
		qdw_col_hvc: get("ecs . systeme . qdw col hvc", scope),
		qcirb: get("ecs . systeme . qcirb", scope),
		qtrac: get("ecs . systeme . qtrac", scope),
		iecs: get("ecs . systeme . iecs", scope),
		rd: get("ecs . systeme . rd", scope),
		rs: get("ecs . systeme . rs", scope),
		rgs: get("ecs . systeme . rgs", scope),
	}),
});

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("ecs . systeme . consommations", scope).map((c) => get("cef", c)),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("ecs . systeme . consommations", scope).map((c) => get("cep", c)),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("ecs . systeme . consommations", scope).map((c) => get("eges", c)),
		),
});

const consommations = defineRule({
	titre: "Liste des consommations",
	export: false,
	evaluate: ({ get }: Context, scope: Scope): Consommation[] => [
		{
			usage: Usage.ecs,
			usage_enr: UsageElectricite.ecs,
			energie:
				s.generateur.isPacHybride(scope.generateur) &&
				get("generateur . mixte", scope.generateur)
					? scope.generateur.bienergie
					: get("generateur . energie", scope.generateur),
			cef: get("ecs . systeme . cecs", scope),
			identifiant_reseau: s.generateur.isReseauUrbain(scope.generateur)
				? scope.generateur.position.reseau_urbain_id
				: null,
		},
		{
			usage: Usage.auxiliaires,
			usage_enr: UsageElectricite.ecs,
			energie: Energie.electricite,
			cef: get("ecs . systeme . caux . gen", scope),
		},
		{
			usage: Usage.auxiliaires,
			usage_enr: UsageElectricite.auxiliaires_distribution,
			energie: Energie.electricite,
			cef: get("ecs . systeme . caux . dist", scope),
		},
	],
});

const becs = defineRule({
	titre: "Besoins d'eau chaude sanitaire proratisés",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§11.1"] },
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const becs = get("ecs . installation . becs", scope.installation);
		const rdim = get("ecs . systeme . rdim", scope);
		return totalise(createParMois((m) => becs[m] * rdim));
	},
});

const cecs = defineRule({
	titre: "Consommation d'eau chaude sanitaire",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§11.2", "§11.3"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const fecs = get("ecs . installation . fecs", scope.installation);
		const iecs = get("ecs . systeme . iecs", scope);
		const becs = get("ecs . systeme . becs", scope).total;
		return becs * (1 - fecs) * iecs;
	},
});

const caux = defineRule({
	titre: "Consommation des auxiliaires",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1", "§15.2.3"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("ecs . systeme . caux . gen", scope) +
		get("ecs . systeme . caux . dist", scope),
});

const caux_gen = defineRule({
	titre: "Consommation des auxiliaires de génération",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const pn = get("generateur . pn", scope.generateur);
		const paux = get("generateur . paux", scope.generateur);
		const becs = get("ecs . systeme . becs", scope).total;
		return ((paux / 1000) * becs) / pn;
	},
});

const caux_dist = defineRule({
	titre: "Consommation des auxiliaires de distribution",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		if (!scope.generateur.position.generateur_collectif) return 0;
		const qcirb = get("ecs . systeme . qcirb", scope).total;
		const qtrac = get("ecs . systeme . qtrac", scope);
		return (qcirb + qtrac) / 1000;
	},
});

const rdim = defineRule({
	titre: "Ratio de dimensionnement",
	source: { texte: "3CL-DPE 2021", sections: ["§11.4"] },
	evaluate: (ctx: Context, { installation }: Scope): number => {
		const n = installation.systemes.length;
		return n ? 1 / n : 0;
	},
});

const qdw = defineRule({
	titre: "Pertes de distribution",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				get("ecs . systeme . qdw ind vc", scope),
				get("ecs . systeme . qdw col vc", scope),
				get("ecs . systeme . qdw col hvc", scope),
			),
		),
});

const qdw_ind_vc = defineRule({
	titre: "Pertes de distribution individuelle en volume chauffé",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const becs = get("ecs . systeme . becs", scope);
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
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const becs = get("ecs . systeme . becs", scope);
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
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const becs = get("ecs . systeme . becs", scope);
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
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		if (!scope.generateur.position.generateur_collectif)
			return totalise(createParMois(() => 0));

		switch (scope.reseau.bouclage) {
			case s.ecs.systeme.Bouclage.boucle: {
				const { surface: sh } = scope.installation;
				const { niveaux_desservis: niveaux } = scope.reseau;
				const rp = get("diagnostic . rp");
				const nj = get("ecs . nj");
				const qdw = get("ecs . systeme . qdw", scope);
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
	evaluate: ({ get }: Context, scope: Scope): number => {
		switch (scope.reseau.bouclage) {
			case s.ecs.systeme.Bouclage.trace: {
				const becs = get("ecs . systeme . becs", scope).total;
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
	evaluate: ({ get }: Context, scope: Scope): number =>
		1 /
		(get("ecs . systeme . rd", scope) *
			get("ecs . generateur . rg", scope.generateur) *
			get("ecs . systeme . rs", scope) *
			get("ecs . systeme . rgs", scope)),
});

const rd = defineRule({
	titre: "Rendement de distribution",
	source: { texte: "3CL-DPE 2021", sections: ["§11.5"] },
	evaluate: (ctx: Context, { reseau, generateur }: Scope): number => {
		if (generateur.position.generateur_collectif) {
			if (!reseau.isolation) return reseau.alimentation_contigue ? 0.28 : 0.26;
			switch (reseau.bouclage) {
				case s.ecs.systeme.Bouclage.trace:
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
	evaluate: ({ get }: Context, scope: Scope): number => {
		const { generateur } = scope;
		switch (true) {
			case null === generateur.stockage:
				return 1;

			case s.generateur.isChaudiereElectrique(generateur): {
				const becs = get("ecs . generateur . becs", generateur).total * 1000;
				const qgw = get("ecs . generateur . qgw", generateur);
				const rd = get("ecs . systeme . rd", scope);
				return 1 / (1 + (qgw * rd) / becs);
			}
			case s.generateur.isChauffeEauElectrique(generateur): {
				const becs = get("ecs . generateur . becs", generateur).total * 1000;
				const qgw = get("ecs . generateur . qgw", generateur);
				const rd = get("ecs . systeme . rd", scope);
				return generateur.stockage.ballon_vertical &&
					generateur.signaletique.label === s.generateur.Label.ne_performance_c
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
	evaluate: ({ get }: Context, scope: Scope): number => {
		const { generateur, reseau } = scope;
		switch (true) {
			case s.generateur.isReseauUrbain(generateur):
			case generateur.position.generateur_multi_batiment:
				return reseau.isolation ? 0.9 : 0.75;
			default:
				return get("ecs . generateur . rgs", generateur);
		}
	},
});

export default {
	"ecs . systeme": systeme,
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
