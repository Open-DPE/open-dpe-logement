import * as s from "@open-dpe-logement/schemas";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import type { Scope as ScopeSysteme } from "./ecs.systeme.js";
import tables from "../../tables/index.js";

import { Energie } from "@open-dpe-logement/schemas/common";
import type { Totalise, ParMois, Performance } from "../../types.js";

import {
	mergePerformances,
	totalise,
	createParMois,
	mergeParMois,
} from "../../mecanisms/index.js";

export type Scope = s.ecs.installation.Installation;

const installation = defineRule({
	titre: "Données calculées de l'installation d'eau chaude sanitaire",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		cef: Performance;
		cep: Performance;
		eges: Performance;
		becs: Totalise<ParMois<number>>;
		cecs: number;
		cecs_elec: number;
		rdim: number;
		fecs: number;
		caux: number;
		caux_dist: number;
		caux_gen: number;
		qdw: Totalise<ParMois<number>>;
		qdw_ind_vc: Totalise<ParMois<number>>;
		qdw_col_vc: Totalise<ParMois<number>>;
		qdw_col_hvc: Totalise<ParMois<number>>;
	} => ({
		cef: get("ecs . installation . cef", scope),
		cep: get("ecs . installation . cep", scope),
		eges: get("ecs . installation . eges", scope),
		becs: get("ecs . installation . becs", scope),
		cecs: get("ecs . installation . cecs", scope),
		cecs_elec: get("ecs . installation . cecs . elec", scope),
		rdim: get("ecs . installation . rdim", scope),
		fecs: get("ecs . installation . fecs", scope),
		caux: get("ecs . installation . caux", scope),
		caux_dist: get("ecs . installation . caux . dist", scope),
		caux_gen: get("ecs . installation . caux . gen", scope),
		qdw: get("ecs . installation . qdw", scope),
		qdw_ind_vc: get("ecs . installation . qdw ind vc", scope),
		qdw_col_vc: get("ecs . installation . qdw col vc", scope),
		qdw_col_hvc: get("ecs . installation . qdw col hvc", scope),
	}),
});

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("ecs . installation . systemes", scope).map((item) =>
				get("ecs . systeme . cef", item),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("ecs . installation . systemes", scope).map((item) =>
				get("ecs . systeme . cep", item),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("ecs . installation . systemes", scope).map((item) =>
				get("ecs . systeme . eges", item),
			),
		),
});

const becs = defineRule({
	titre: "Besoins d'eau chaude sanitaire proratisés",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§11.1"] },
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const becs = get("ecs . becs");
		const rdim = get("ecs . installation . rdim", scope);
		return totalise(createParMois((m) => becs[m] * rdim));
	},
});

const cecs = defineRule({
	titre: "Consommation d'eau chaude sanitaire",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§11.2"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("ecs . installation . systemes", scope).reduce(
			(acc, item) => acc + get("ecs . systeme . cecs", item),
			0,
		),
});

const cecs_elec = defineRule({
	titre: "Consommation électrique d'eau chaude sanitaire",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("ecs . installation . systemes", scope)
			.filter((item) => item.generateur.energie === Energie.electricite)
			.reduce((acc, item) => acc + get("ecs . systeme . cecs", item), 0),
});

const rdim = defineRule({
	titre: "Ratio de dimensionnement",
	source: { texte: "3CL-DPE 2021", sections: ["§11.2"] },
	evaluate: ({ get }: Context, { surface }: Scope): number => {
		const surface_thermique = get("ecs . surface thermique");
		return surface_thermique ? surface / surface_thermique : 0;
	},
});

const fecs = defineRule({
	titre: "Facteur de couverture solaire",
	source: { texte: "3CL-DPE 2021", sections: ["§18.4"] },
	evaluate: (
		{ get, situation, annee }: Context,
		{ solaire_thermique }: Scope,
	): number => {
		if (!solaire_thermique) return 0;
		if (solaire_thermique.fecs) return solaire_thermique.fecs;

		const annee_installation =
			solaire_thermique.annee_installation ??
			situation.batiment.annee_construction;

		return tables["ecs . fecs"].get({
			zone_climatique: get("climat . zone climatique"),
			anciennete: annee - annee_installation,
			type_batiment: situation.batiment.type,
			usage: solaire_thermique.usage,
		});
	},
});

const caux = defineRule({
	titre: "Consommation des auxiliaires",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1", "§15.2.3"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("ecs . installation . systemes", scope).reduce(
			(acc, item) => acc + get("ecs . systeme . caux", item),
			0,
		),
});

const caux_dist = defineRule({
	titre: "Consommation des auxiliaires de distribution",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("ecs . installation . systemes", scope).reduce(
			(acc, item) => acc + get("ecs . systeme . caux . dist", item),
			0,
		),
});

const caux_gen = defineRule({
	titre: "Consommation des auxiliaires de génération",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("ecs . installation . systemes", scope).reduce(
			(acc, item) => acc + get("ecs . systeme . caux . gen", item),
			0,
		),
});

const qdw = defineRule({
	titre: "Pertes de distribution",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...get("ecs . installation . systemes", scope).map((item) =>
					get("ecs . systeme . qdw", item),
				),
			),
		),
});

const qdw_ind_vc = defineRule({
	titre: "Pertes de distribution individuelle en volume chauffé",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...get("ecs . installation . systemes", scope).map((item) =>
					get("ecs . systeme . qdw ind vc", item),
				),
			),
		),
});

const qdw_col_vc = defineRule({
	titre: "Pertes de distribution collective en volume chauffé",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...get("ecs . installation . systemes", scope).map((item) =>
					get("ecs . systeme . qdw col vc", item),
				),
			),
		),
});

const qdw_col_hvc = defineRule({
	titre: "Pertes de distribution collective hors volume chauffé",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...get("ecs . installation . systemes", scope).map((item) =>
					get("ecs . systeme . qdw col hvc", item),
				),
			),
		),
});

const systemes = defineRule({
	titre: "Liste des systèmes associés",
	prive: true,
	evaluate: (ctx: Context, scope: Scope): ScopeSysteme[] =>
		scope.systemes.map((item) => ({ ...item, installation: scope })),
});

export default {
	"ecs . installation": installation,
	"ecs . installation . cef": cef,
	"ecs . installation . cep": cep,
	"ecs . installation . eges": eges,
	"ecs . installation . becs": becs,
	"ecs . installation . cecs": cecs,
	"ecs . installation . cecs . elec": cecs_elec,
	"ecs . installation . rdim": rdim,
	"ecs . installation . fecs": fecs,
	"ecs . installation . caux": caux,
	"ecs . installation . caux . dist": caux_dist,
	"ecs . installation . caux . gen": caux_gen,
	"ecs . installation . qdw": qdw,
	"ecs . installation . qdw ind vc": qdw_ind_vc,
	"ecs . installation . qdw col vc": qdw_col_vc,
	"ecs . installation . qdw col hvc": qdw_col_hvc,
	"ecs . installation . systemes": systemes,
};
