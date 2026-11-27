import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import type { Totalise, ParMois, Performance } from "../../types.js";
import type { Scope as ScopeSysteme } from "../ecs/ecs.systeme.js";

import { Methode } from "@open-dpe-logement/schemas/diagnostic";
import { Mois, Scenario } from "@open-dpe-logement/schemas/common";
import {
	type GenerateurEcs,
	isGenerateurEcs,
} from "@open-dpe-logement/schemas/generateur";

import {
	mergePerformances,
	totalise,
	createParMois,
	mergeParMois,
} from "../../mecanisms/index.js";

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue, situation }: Context): Performance =>
		mergePerformances(
			...situation.ecs.installations.map((item) =>
				evalue("ecs . installation . cef", item),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue, situation }: Context): Performance =>
		mergePerformances(
			...situation.ecs.installations.map((item) =>
				evalue("ecs . installation . cep", item),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue, situation }: Context): Performance =>
		mergePerformances(
			...situation.ecs.installations.map((item) =>
				evalue("ecs . installation . eges", item),
			),
		),
});

const becs = defineRule({
	titre: "Besoins d'eau chaude sanitaire",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§11.1"] },
	formule: ({ evalue, scenario }: Context): Totalise<ParMois<number>> => {
		const nadeq = evalue("ecs . nadeq");
		const tefs = evalue("ecs . tefs");
		const nj = evalue("ecs . nj");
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
	formule: ({ evalue, situation }: Context): number =>
		situation.ecs.installations.reduce(
			(acc, item) => acc + evalue("ecs . installation . cecs", item),
			0,
		),
});

const cecs_elec = defineRule({
	titre: "Consommation électrique d'eau chaude sanitaire",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	formule: ({ evalue, situation }: Context): number =>
		situation.ecs.installations.reduce(
			(acc, item) => acc + evalue("ecs . installation . cecs . elec", item),
			0,
		),
});

const caux = defineRule({
	titre: "Consommation des auxiliaires",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1", "§15.2.3"] },
	formule: ({ evalue, situation }: Context): number =>
		situation.ecs.installations.reduce(
			(acc, item) => acc + evalue("ecs . installation . caux", item),
			0,
		),
});

const caux_dist = defineRule({
	titre: "Consommation des auxiliaires de distribution",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	formule: ({ evalue, situation }: Context): number =>
		situation.ecs.installations.reduce(
			(acc, item) => acc + evalue("ecs . installation . caux . dist", item),
			0,
		),
});

const caux_gen = defineRule({
	titre: "Consommation des auxiliaires de génération",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1"] },
	formule: ({ evalue, situation }: Context): number =>
		situation.ecs.installations.reduce(
			(acc, item) => acc + evalue("ecs . installation . caux . gen", item),
			0,
		),
});

const nmax = defineRule({
	titre: "Coefficient d'occupation maximal",
	source: { texte: "3CL-DPE 2021", sections: ["§11.1"] },
	formule: ({ evalue, situation }: Context): number => {
		const sh = evalue("diagnostic . sh");
		switch (evalue("diagnostic . methode")) {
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
	formule: ({ evalue, situation }: Context): number => {
		const { logements } = situation.batiment;
		const nmax = evalue("ecs . nmax");
		// Nadeq = Nblgt × f(Nmax), avec Nblgt = 1 pour un appartement
		const nblgt =
			evalue("diagnostic . methode") === Methode.appartement ? 1 : logements;
		return nmax < 1.75 ? nmax * nblgt : nblgt * (1.75 + 0.3 * (nmax - 1.75));
	},
});

const tefs = defineRule({
	titre: "Température moyenne d'eau froide sanitaire",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§11.1"] },
	formule: ({ evalue }: Context): ParMois<number> => {
		const sollicitations = evalue("climat . sollicitations");
		return createParMois((m) => sollicitations[m].tefs);
	},
});

const surface_thermique = defineRule({
	titre: "Surface thermique",
	unite: "m²",
	formule: ({ situation }: Context): number =>
		situation.ecs.installations.reduce((acc, { surface }) => acc + surface, 0),
});

const qgw = defineRule({
	titre: "Pertes de stockage",
	unite: "Wh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.1", "§11.6"] },
	formule: ({ evalue }: Context): number =>
		evalue("ecs . generateurs").reduce(
			(acc, item) => acc + evalue("ecs . generateur . qgw", item),
			0,
		),
});

const qgw_rec = defineRule({
	titre: "Pertes de stockage récupérables",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.1"] },
	formule: ({ evalue }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...evalue("ecs . generateurs").map((item) =>
					evalue("ecs . generateur . qgw rec", item),
				),
			),
		),
});

const qdw = defineRule({
	titre: "Pertes de distribution",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	formule: ({ evalue, situation }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...situation.ecs.installations.map((item) =>
					evalue("ecs . installation . qdw", item),
				),
			),
		),
});

const qdw_rec = defineRule({
	titre: "Pertes de distribution récupérables",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.1"] },
	formule: ({ evalue }: Context): Totalise<ParMois<number>> => {
		const nref = evalue("chauffage . nref");
		const qdw_ind_vc = evalue("ecs . qdw ind vc");
		const qdw_col_vc = evalue("ecs . qdw col vc");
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
	formule: ({ evalue, situation }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...situation.ecs.installations.map((item) =>
					evalue("ecs . installation . qdw ind vc", item),
				),
			),
		),
});

const qdw_col_vc = defineRule({
	titre: "Pertes de distribution collective en volume chauffé",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	formule: ({ evalue, situation }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...situation.ecs.installations.map((item) =>
					evalue("ecs . installation . qdw col vc", item),
				),
			),
		),
});

const qdw_col_hvc = defineRule({
	titre: "Pertes de distribution collective hors volume chauffé",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.3"] },
	formule: ({ evalue, situation }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...situation.ecs.installations.map((item) =>
					evalue("ecs . installation . qdw col hvc", item),
				),
			),
		),
});

const nj = defineRule({
	titre: "Nombre de jours",
	unite: "jours",
	source: { texte: "3CL-DPE 2021", sections: ["§11.1"] },
	formule: (ctx: Context): Totalise<ParMois<number>> => ({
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

const generateurs = defineRule({
	titre: "Liste des générateurs d'eau chaude sanitaire",
	formule: ({ situation }: Context): GenerateurEcs[] =>
		situation.generateurs
			.filter((generateur) => isGenerateurEcs(generateur))
			.filter((generateur) =>
				situation.ecs.installations.some((installation) =>
					installation.systemes.some(
						(systeme) => systeme.generateur.reference === generateur.reference,
					),
				),
			),
});

const systemes = defineRule({
	titre: "Liste des systèmes d'eau chaude sanitaire",
	prive: true,
	formule: ({ evalue, situation }: Context): ScopeSysteme[] =>
		situation.ecs.installations.flatMap((installation) =>
			evalue("ecs . installation . systemes", installation),
		),
});

export default {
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
	"ecs . generateurs": generateurs,
	"ecs . systemes": systemes,
};
