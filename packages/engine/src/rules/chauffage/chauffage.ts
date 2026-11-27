import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import type { Totalise, ParMois, Performance } from "../../types.js";

import {
	mergePerformances,
	totalise,
	createParMois,
	mergeParMois,
} from "../../mecanisms/index.js";

import type { Scope as ScopeSysteme } from "../chauffage/chauffage.systeme.js";

import { Inertie } from "@open-dpe-logement/schemas/enveloppe";
import { Scenario, ZoneClimatique } from "@open-dpe-logement/schemas/common";

import {
	type GenerateurChauffage,
	isGenerateurChauffage,
} from "@open-dpe-logement/schemas/generateur";

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue, situation }: Context): Performance =>
		mergePerformances(
			...situation.chauffage.installations.map((item) =>
				evalue("chauffage . installation . cef", item),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue, situation }: Context): Performance =>
		mergePerformances(
			...situation.chauffage.installations.map((item) =>
				evalue("chauffage . installation . cep", item),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue, situation }: Context): Performance =>
		mergePerformances(
			...situation.chauffage.installations.map((item) =>
				evalue("chauffage . installation . eges", item),
			),
		),
});

const cch = defineRule({
	titre: "Consommation de chauffage",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§9"] },
	formule: ({ evalue, situation }: Context): number =>
		situation.chauffage.installations.reduce(
			(acc, item) => acc + evalue("chauffage . installation . cch", item),
			0,
		),
});

const cch_elec = defineRule({
	titre: "Consommation électrique de chauffage",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	formule: ({ evalue, situation }: Context): number =>
		situation.chauffage.installations.reduce(
			(acc, item) =>
				acc + evalue("chauffage . installation . cch . elec", item),
			0,
		),
});

const caux = defineRule({
	titre: "Consommation des auxiliaires",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1", "§15.2.3"] },
	formule: ({ evalue, situation }: Context): number =>
		situation.chauffage.installations.reduce(
			(acc, item) => acc + evalue("chauffage . installation . caux", item),
			0,
		),
});

const caux_dist = defineRule({
	titre: "Consommation des auxiliaires de distribution",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2"] },
	formule: ({ evalue, situation }: Context): number =>
		situation.chauffage.installations.reduce(
			(acc, item) =>
				acc + evalue("chauffage . installation . caux . dist", item),
			0,
		),
});

const caux_gen = defineRule({
	titre: "Consommation des auxiliaires de génération",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1.1"] },
	formule: ({ evalue, situation }: Context): number =>
		situation.chauffage.installations.reduce(
			(acc, item) =>
				acc + evalue("chauffage . installation . caux . gen", item),
			0,
		),
});

const bch = defineRule({
	titre: "Besoins de chauffage",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§9"] },
	formule: ({ evalue }: Context): Totalise<ParMois<number>> => {
		const bch_hp = evalue("chauffage . bch hp");
		const qgw_rec = evalue("ecs . qgw rec");
		const qdw_rec = evalue("ecs . qdw rec");
		const qgen_rec = evalue("chauffage . qgen rec");
		return totalise(
			createParMois(
				(m) => bch_hp[m] - (qgw_rec[m] + qdw_rec[m] + qgen_rec[m]) / 1000,
			),
		);
	},
});

const bch_hp = defineRule({
	titre: "Besoins de chauffage hors pertes récupérables",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.1"] },
	formule: ({ evalue }: Context): Totalise<ParMois<number>> => {
		const bv = evalue("chauffage . bv");
		const dh = evalue("chauffage . dh");
		return totalise(createParMois((m) => (bv[m] * dh[m]) / 1000));
	},
});

const bv = defineRule({
	titre: "Besoins de chauffage par kelvin",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§2"] },
	formule: ({ evalue }: Context): ParMois<number> => {
		const gv = evalue("enveloppe . gv");
		const f = evalue("chauffage . f");
		return createParMois((mois) => gv * (1 - f[mois]));
	},
});

const f = defineRule({
	titre: "Fraction des besoins de chauffage couverts par les apports gratuits",
	source: { texte: "3CL-DPE 2021", sections: ["§6.1"] },
	formule: ({ evalue }: Context): ParMois<number> => {
		const gv = evalue("enveloppe . gv");
		const inertie = evalue("enveloppe . inertie");
		const as = evalue("chauffage . as");
		const ai = evalue("chauffage . ai");
		const dh = evalue("chauffage . dh");
		return createParMois((mois) => {
			if (!gv || !dh[mois]) return 0;
			const x = (as[mois] + ai[mois]) / (gv * dh[mois]);
			if (x === 1) return 0;
			switch (inertie) {
				case Inertie.tres_lourde:
				case Inertie.lourde:
					return (x - x ** 3.6) / (1 - x ** 3.6);
				case Inertie.moyenne:
					return (x - x ** 2.9) / (1 - x ** 2.9);
				case Inertie.legere:
					return (x - x ** 2.5) / (1 - x ** 2.5);
			}
		});
	},
});

const as = defineRule({
	titre: "Apports solaires",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§6.1"] },
	formule: ({ evalue }: Context): Totalise<ParMois<number>> => {
		const e = evalue("chauffage . e");
		const sse = evalue("enveloppe . sse");
		return totalise(createParMois((m) => sse[m] * e[m] * 1000));
	},
});

const ai = defineRule({
	titre: "Apports internes",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§6.1"] },
	formule: ({ evalue }: Context): Totalise<ParMois<number>> => {
		const sh = evalue("diagnostic . sh");
		const nadeq = evalue("ecs . nadeq");
		const nref = evalue("chauffage . nref");
		return totalise(
			createParMois(
				(m) => ((3.18 + 0.34) * sh + 90 * (132 / 168) * nadeq) * nref[m],
			),
		);
	},
});

const qgen_rec = defineRule({
	titre: "Pertes de génération récupérables",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.1"] },
	formule: ({ evalue }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...evalue("chauffage . generateurs").map((item) =>
					evalue("generateur . qgen rec", item),
				),
				...evalue("ecs . generateurs").map((item) =>
					evalue("generateur . qgen rec", item),
				),
			),
		),
});

const e = defineRule({
	titre: "Ensoleillement reçu en période de chauffage",
	unite: "kWh/m²",
	source: { texte: "3CL-DPE 2021", sections: ["§6.1"] },
	formule: ({ evalue }: Context): ParMois<number> => {
		const sollicitations = evalue("climat . sollicitations");
		return createParMois((m) => sollicitations[m].e);
	},
});

const text = defineRule({
	titre: "Température extérieure",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§6.1"] },
	formule: ({ evalue }: Context): ParMois<number | null> => {
		const sollicitations = evalue("climat . sollicitations");
		return createParMois((m) => sollicitations[m].text);
	},
});

const nref = defineRule({
	titre: "Nombre d'heures de chauffage",
	unite: "h",
	source: { texte: "3CL-DPE 2021", sections: ["§6.1"] },
	formule: ({ evalue, scenario }: Context): Totalise<ParMois<number>> => {
		const sollicitations = evalue("climat . sollicitations");
		return totalise(
			createParMois((m) => {
				switch (scenario) {
					case Scenario.conventionnel:
						return sollicitations[m].nref19;
					case Scenario.depensier:
						return sollicitations[m].nref21;
				}
			}),
		);
	},
});

const dh = defineRule({
	titre: "Degré-heure de chauffage",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§6.1"] },
	formule: ({ evalue, scenario }: Context): Totalise<ParMois<number>> => {
		const sollicitations = evalue("climat . sollicitations");
		return totalise(
			createParMois((m) => {
				switch (scenario) {
					case Scenario.conventionnel:
						return sollicitations[m].dh19;
					case Scenario.depensier:
						return sollicitations[m].dh21;
				}
			}),
		);
	},
});

const dh14 = defineRule({
	titre: "Degré-heure de chauffage base 14",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§9.8"] },
	formule: ({ evalue }: Context): Totalise<ParMois<number>> => {
		const sollicitations = evalue("climat . sollicitations");
		return totalise(createParMois((m) => sollicitations[m].dh14));
	},
});

const tcons = defineRule({
	titre: "Température de consigne de chauffage",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.1"] },
	formule: ({ scenario }: Context): number => {
		switch (scenario) {
			case Scenario.conventionnel:
				return 19;
			case Scenario.depensier:
				return 21;
		}
	},
});

const effet_joule = defineRule({
	titre: "Chauffage majoritaire par effet joule",
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/46" },
	],
	formule: ({ evalue, situation }: Context): boolean => {
		const sh = evalue("chauffage . surface thermique");
		const sh_effet_joule = situation.chauffage.installations
			.filter((item) => evalue("chauffage . installation . effet joule", item))
			.reduce((acc, { surface }) => acc + surface, 0);
		return sh_effet_joule > sh / 2;
	},
});

const surface_thermique = defineRule({
	titre: "Surface thermique",
	unite: "m²",
	formule: ({ situation }: Context): number =>
		situation.chauffage.installations.reduce(
			(acc, { surface }) => acc + surface,
			0,
		),
});

const fut_pac_hybride = defineRule({
	titre: "Facteur d'utilisation du mode PAC",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.4.3"] },
	formule: ({ evalue }: Context): number => {
		switch (evalue("climat . zone climatique")) {
			case ZoneClimatique.H1a:
			case ZoneClimatique.H1b:
			case ZoneClimatique.H1c:
				return 0.8;
			case ZoneClimatique.H2a:
			case ZoneClimatique.H2b:
			case ZoneClimatique.H2c:
			case ZoneClimatique.H2d:
				return 0.83;
			case ZoneClimatique.H3:
				return 0.88;
		}
	},
});

const generateurs = defineRule({
	titre: "Liste des générateurs de chauffage",
	formule: ({ situation }: Context): GenerateurChauffage[] =>
		situation.generateurs
			.filter((generateur) => isGenerateurChauffage(generateur))
			.filter((generateur) =>
				situation.chauffage.installations.some((installation) =>
					installation.systemes.some(
						(systeme) => systeme.generateur.reference === generateur.reference,
					),
				),
			),
});

const systemes = defineRule({
	titre: "Liste des systèmes de chauffage",
	prive: true,
	formule: ({ evalue, situation }: Context): ScopeSysteme[] =>
		situation.chauffage.installations.flatMap((installation) =>
			evalue("chauffage . installation . systemes", installation),
		),
});

export default {
	"chauffage . cef": cef,
	"chauffage . cep": cep,
	"chauffage . eges": eges,
	"chauffage . cch": cch,
	"chauffage . cch . elec": cch_elec,
	"chauffage . caux": caux,
	"chauffage . caux . dist": caux_dist,
	"chauffage . caux . gen": caux_gen,
	"chauffage . bch": bch,
	"chauffage . bch hp": bch_hp,
	"chauffage . bv": bv,
	"chauffage . f": f,
	"chauffage . ai": ai,
	"chauffage . as": as,
	"chauffage . qgen rec": qgen_rec,
	"chauffage . e": e,
	"chauffage . text": text,
	"chauffage . nref": nref,
	"chauffage . dh": dh,
	"chauffage . dh14": dh14,
	"chauffage . tcons": tcons,
	"chauffage . effet joule": effet_joule,
	"chauffage . surface thermique": surface_thermique,
	"chauffage . fut pac hybride": fut_pac_hybride,
	"chauffage . generateurs": generateurs,
	"chauffage . systemes": systemes,
};
