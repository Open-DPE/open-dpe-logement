import * as s from "@open-dpe-logement/schemas";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";

import { Mois, Scenario } from "@open-dpe-logement/schemas/common";
import { Methode } from "@open-dpe-logement/schemas/diagnostic";
import type { Totalise, ParMois, Performance } from "../../types.js";

import {
	mergePerformances,
	totalise,
	createParMois,
	mergeParMois,
} from "../../mecanisms/index.js";

const ecs = defineRule({
	titre: "Données d'eau chaude sanitaire calculées",
	evaluate: ({
		get,
	}: Context): {
		cef: Performance;
		cep: Performance;
		eges: Performance;
		becs: Totalise<ParMois<number>>;
		cecs: number;
		cecs_elec: number;
		caux: number;
		caux_dist: number;
		caux_gen: number;
		nmax: number;
		nadeq: number;
		tefs: ParMois<number>;
		surface_thermique: number;
		qgw: number;
		qgw_rec: Totalise<ParMois<number>>;
		qdw: Totalise<ParMois<number>>;
		qdw_rec: Totalise<ParMois<number>>;
		qdw_ind_vc: Totalise<ParMois<number>>;
		qdw_col_vc: Totalise<ParMois<number>>;
		qdw_col_hvc: Totalise<ParMois<number>>;
		nj: Totalise<ParMois<number>>;
	} => ({
		cef: get("ecs . cef"),
		cep: get("ecs . cep"),
		eges: get("ecs . eges"),
		becs: get("ecs . becs"),
		cecs: get("ecs . cecs"),
		cecs_elec: get("ecs . cecs . elec"),
		caux: get("ecs . caux"),
		caux_dist: get("ecs . caux . dist"),
		caux_gen: get("ecs . caux . gen"),
		nmax: get("ecs . nmax"),
		nadeq: get("ecs . nadeq"),
		tefs: get("ecs . tefs"),
		surface_thermique: get("ecs . surface thermique"),
		qgw: get("ecs . qgw"),
		qgw_rec: get("ecs . qgw rec"),
		qdw: get("ecs . qdw"),
		qdw_rec: get("ecs . qdw rec"),
		qdw_ind_vc: get("ecs . qdw ind vc"),
		qdw_col_vc: get("ecs . qdw col vc"),
		qdw_col_hvc: get("ecs . qdw col hvc"),
		nj: get("ecs . nj"),
	}),
});

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get, situation }: Context): Performance =>
		mergePerformances(
			...situation.ecs.installations.map((item) =>
				get("ecs . installation . cef", item),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get, situation }: Context): Performance =>
		mergePerformances(
			...situation.ecs.installations.map((item) =>
				get("ecs . installation . cep", item),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get, situation }: Context): Performance =>
		mergePerformances(
			...situation.ecs.installations.map((item) =>
				get("ecs . installation . eges", item),
			),
		),
});

const becs = defineRule({
	titre: "Besoins d'eau chaude sanitaire",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§11.1"] },
	evaluate: ({ get, scenario }: Context): Totalise<ParMois<number>> => {
		const nadeq = get("ecs . nadeq");
		const tefs = get("ecs . tefs");
		const nj = get("ecs . nj");
		return totalise(
			createParMois((m) => {
				switch (scenario) {
					case Scenario.conventionnel:
						return (1.163 * nadeq * 56 * (40 - tefs[m]) * nj[m]) / 1000;
					case Scenario.depensier:
						return (1.163 * nadeq * 79 * (40 - tefs[m]) * nj[m]) / 1000;
				}
			}),
		);
	},
});

const cecs = defineRule({
	titre: "Consommation d'eau chaude sanitaire",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§11.2"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.ecs.installations.reduce(
			(acc, item) => acc + get("ecs . installation . cecs", item),
			0,
		),
});

const cecs_elec = defineRule({
	titre: "Consommation électrique d'eau chaude sanitaire",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.ecs.installations.reduce(
			(acc, item) => acc + get("ecs . installation . cecs . elec", item),
			0,
		),
});

const caux = defineRule({
	titre: "Consommation des auxiliaires",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1", "§15.2.3"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.ecs.installations.reduce(
			(acc, item) => acc + get("ecs . installation . caux", item),
			0,
		),
});

const caux_dist = defineRule({
	titre: "Consommation des auxiliaires de distribution",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.ecs.installations.reduce(
			(acc, item) => acc + get("ecs . installation . caux . dist", item),
			0,
		),
});

const caux_gen = defineRule({
	titre: "Consommation des auxiliaires de génération",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.ecs.installations.reduce(
			(acc, item) => acc + get("ecs . installation . caux . gen", item),
			0,
		),
});

const nmax = defineRule({
	titre: "Coefficient d'occupation maximal",
	source: { texte: "3CL-DPE 2021", sections: ["§11.1"] },
	evaluate: ({ get, situation }: Context): number => {
		const sh = get("diagnostic . sh");
		switch (get("diagnostic . methode")) {
			case Methode.maison: {
				// Une maison peut compter 2 logements : Nmax est calculé pour un logement moyen
				const shmoy = sh / situation.batiment.logements;
				if (shmoy < 30) return 1;
				if (shmoy < 70) return 1.75 - 0.01875 * (70 - shmoy);
				return 0.025 * shmoy;
			}
			// Appartement : Nblgt = 1, la surface moyenne est celle de l'appartement
			case Methode.appartement:
				if (sh < 10) return 1;
				if (sh < 50) return 1.75 - 0.01875 * (50 - sh);
				return 0.035 * sh;
			case Methode.immeuble: {
				const shmoy = sh / situation.batiment.logements;
				if (shmoy < 10) return 1;
				if (shmoy < 50) return 1.75 - 0.01875 * (50 - shmoy);
				return 0.035 * shmoy;
			}
		}
	},
});

const nadeq = defineRule({
	titre: "Nombre d'adultes équivalents",
	source: { texte: "3CL-DPE 2021", sections: ["§11.1"] },
	evaluate: ({ get, situation }: Context): number => {
		const { logements } = situation.batiment;
		const nmax = get("ecs . nmax");
		// Nadeq = Nblgt × f(Nmax), avec Nblgt = 1 pour un appartement
		const nblgt =
			get("diagnostic . methode") === Methode.appartement ? 1 : logements;
		return nmax < 1.75 ? nmax * nblgt : nblgt * (1.75 + 0.3 * (nmax - 1.75));
	},
});

const tefs = defineRule({
	titre: "Température moyenne d'eau froide sanitaire",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§11.1"] },
	evaluate: ({ get }: Context): ParMois<number> => {
		const sollicitations = get("climat . sollicitations");
		return createParMois((m) => sollicitations[m].tefs);
	},
});

const surface_thermique = defineRule({
	titre: "Surface thermique",
	unite: "m²",
	evaluate: ({ situation }: Context): number =>
		situation.ecs.installations.reduce((acc, { surface }) => acc + surface, 0),
});

const qgw = defineRule({
	titre: "Pertes de stockage",
	unite: "Wh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.1", "§11.6"] },
	evaluate: (ctx: Context): number =>
		ctx.situation.generateurs
			.filter((item) => s.generateur.isGenerateurEcs(item))
			.reduce((acc, item) => acc + ctx.get("ecs . generateur . qgw", item), 0),
});

const qgw_rec = defineRule({
	titre: "Pertes de stockage récupérables",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.1"] },
	evaluate: ({ get, situation }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...situation.generateurs
					.filter((item) => s.generateur.isGenerateurEcs(item))
					.map((item) => get("ecs . generateur . qgw rec", item)),
			),
		),
});

const qdw = defineRule({
	titre: "Pertes de distribution",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	evaluate: ({ get, situation }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...situation.ecs.installations.map((item) =>
					get("ecs . installation . qdw", item),
				),
			),
		),
});

const qdw_rec = defineRule({
	titre: "Pertes de distribution récupérables",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.1"] },
	evaluate: ({ get }: Context): Totalise<ParMois<number>> => {
		const nref = get("chauffage . nref");
		const qdw_ind_vc = get("ecs . qdw ind vc");
		const qdw_col_vc = get("ecs . qdw col vc");
		return totalise(
			createParMois(
				(m) => 0.48 * nref[m] * ((qdw_ind_vc[m] + qdw_col_vc[m]) / 8760),
			),
		);
	},
});

const qdw_ind_vc = defineRule({
	titre: "Pertes de distribution individuelle en volume chauffé",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	evaluate: ({ get, situation }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...situation.ecs.installations.map((item) =>
					get("ecs . installation . qdw ind vc", item),
				),
			),
		),
});

const qdw_col_vc = defineRule({
	titre: "Pertes de distribution collective en volume chauffé",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	evaluate: ({ get, situation }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...situation.ecs.installations.map((item) =>
					get("ecs . installation . qdw col vc", item),
				),
			),
		),
});

const qdw_col_hvc = defineRule({
	titre: "Pertes de distribution collective hors volume chauffé",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	evaluate: ({ get, situation }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...situation.ecs.installations.map((item) =>
					get("ecs . installation . qdw col hvc", item),
				),
			),
		),
});

const nj = defineRule({
	titre: "Nombre de jours",
	unite: "jours",
	source: { texte: "3CL-DPE 2021", sections: ["§11.1"] },
	evaluate: (ctx: Context): Totalise<ParMois<number>> => ({
		[Mois.janvier]: 31,
		[Mois.fevrier]: 28,
		[Mois.mars]: 31,
		[Mois.avril]: 30,
		[Mois.mai]: 31,
		[Mois.juin]: 30,
		[Mois.juillet]: 31,
		[Mois.aout]: 31,
		[Mois.septembre]: 30,
		[Mois.octobre]: 31,
		[Mois.novembre]: 30,
		[Mois.decembre]: 24,
		total: 358,
	}),
});

export default {
	ecs: ecs,
	"ecs . cef": cef,
	"ecs . cep": cep,
	"ecs . eges": eges,
	"ecs . becs": becs,
	"ecs . cecs": cecs,
	"ecs . cecs . elec": cecs_elec,
	"ecs . caux": caux,
	"ecs . caux . dist": caux_dist,
	"ecs . caux . gen": caux_gen,
	"ecs . nmax": nmax,
	"ecs . nadeq": nadeq,
	"ecs . tefs": tefs,
	"ecs . surface thermique": surface_thermique,
	"ecs . qgw": qgw,
	"ecs . qgw rec": qgw_rec,
	"ecs . qdw": qdw,
	"ecs . qdw rec": qdw_rec,
	"ecs . qdw ind vc": qdw_ind_vc,
	"ecs . qdw col vc": qdw_col_vc,
	"ecs . qdw col hvc": qdw_col_hvc,
	"ecs . nj": nj,
};
