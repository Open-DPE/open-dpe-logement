import * as s from "@open-dpe-logement/schemas";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";

import {
	mergePerformances,
	totalise,
	createParMois,
	mergeParMois,
} from "../../mecanisms/index.js";

import { Inertie } from "@open-dpe-logement/schemas/enveloppe";
import { Scenario, ZoneClimatique } from "@open-dpe-logement/schemas/common";
import { type Totalise, type ParMois, type Performance } from "../../types.js";

const chauffage = defineRule({
	titre: "Données de chauffage calculées",
	evaluate: ({
		get,
	}: Context): {
		cef: Performance;
		cep: Performance;
		eges: Performance;
		cch: number;
		cch_elec: number;
		caux: number;
		caux_dist: number;
		caux_gen: number;
		bch: Totalise<ParMois<number>>;
		bch_hp: Totalise<ParMois<number>>;
		bv: ParMois<number>;
		f: ParMois<number>;
		ai: Totalise<ParMois<number>>;
		as: Totalise<ParMois<number>>;
		qgen_rec: Totalise<ParMois<number>>;
		e: ParMois<number>;
		text: ParMois<number | null>;
		nref: Totalise<ParMois<number>>;
		dh: Totalise<ParMois<number>>;
		dh14: Totalise<ParMois<number>>;
		tcons: number;
		effet_joule: boolean;
		surface_thermique: number;
		fut_pac_hybride: number;
	} => ({
		cef: get("chauffage . cef"),
		cep: get("chauffage . cep"),
		eges: get("chauffage . eges"),
		cch: get("chauffage . cch"),
		cch_elec: get("chauffage . cch . elec"),
		caux: get("chauffage . caux"),
		caux_dist: get("chauffage . caux . dist"),
		caux_gen: get("chauffage . caux . gen"),
		bch: get("chauffage . bch"),
		bch_hp: get("chauffage . bch hp"),
		bv: get("chauffage . bv"),
		f: get("chauffage . f"),
		ai: get("chauffage . ai"),
		as: get("chauffage . as"),
		qgen_rec: get("chauffage . qgen rec"),
		e: get("chauffage . e"),
		text: get("chauffage . text"),
		nref: get("chauffage . nref"),
		dh: get("chauffage . dh"),
		dh14: get("chauffage . dh14"),
		tcons: get("chauffage . tcons"),
		effet_joule: get("chauffage . effet joule"),
		surface_thermique: get("chauffage . surface thermique"),
		fut_pac_hybride: get("chauffage . fut pac hybride"),
	}),
});

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get, situation }: Context): Performance =>
		mergePerformances(
			...situation.chauffage.installations.map((item) =>
				get("chauffage . installation . cef", item),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get, situation }: Context): Performance =>
		mergePerformances(
			...situation.chauffage.installations.map((item) =>
				get("chauffage . installation . cep", item),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get, situation }: Context): Performance =>
		mergePerformances(
			...situation.chauffage.installations.map((item) =>
				get("chauffage . installation . eges", item),
			),
		),
});

const cch = defineRule({
	titre: "Consommation de chauffage",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§9"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.chauffage.installations.reduce(
			(acc, item) => acc + get("chauffage . installation . cch", item),
			0,
		),
});

const cch_elec = defineRule({
	titre: "Consommation électrique de chauffage",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.chauffage.installations.reduce(
			(acc, item) => acc + get("chauffage . installation . cch . elec", item),
			0,
		),
});

const caux = defineRule({
	titre: "Consommation des auxiliaires",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1", "§15.2.3"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.chauffage.installations.reduce(
			(acc, item) => acc + get("chauffage . installation . caux", item),
			0,
		),
});

const caux_dist = defineRule({
	titre: "Consommation des auxiliaires de distribution",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.chauffage.installations.reduce(
			(acc, item) => acc + get("chauffage . installation . caux . dist", item),
			0,
		),
});

const caux_gen = defineRule({
	titre: "Consommation des auxiliaires de génération",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1.1"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.chauffage.installations.reduce(
			(acc, item) => acc + get("chauffage . installation . caux . gen", item),
			0,
		),
});

const bch = defineRule({
	titre: "Besoins de chauffage",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§9"] },
	evaluate: ({ get }: Context): Totalise<ParMois<number>> => {
		const bch_hp = get("chauffage . bch hp");
		const qgw_rec = get("ecs . qgw rec");
		const qdw_rec = get("ecs . qdw rec");
		const qgen_rec = get("chauffage . qgen rec");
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
	evaluate: ({ get }: Context): Totalise<ParMois<number>> => {
		const bv = get("chauffage . bv");
		const dh = get("chauffage . dh");
		return totalise(createParMois((m) => (bv[m] * dh[m]) / 1000));
	},
});

const bv = defineRule({
	titre: "Besoins de chauffage par kelvin",
	unite: "W/K",
	source: { texte: "3CL-DPE 2021", sections: ["§2"] },
	evaluate: ({ get }: Context): ParMois<number> => {
		const gv = get("enveloppe . gv");
		const f = get("chauffage . f");
		return createParMois((mois) => gv * (1 - f[mois]));
	},
});

const f = defineRule({
	titre: "Fraction des besoins de chauffage couverts par les apports gratuits",
	source: { texte: "3CL-DPE 2021", sections: ["§6.1"] },
	evaluate: ({ get }: Context): ParMois<number> => {
		const gv = get("enveloppe . gv");
		const inertie = get("enveloppe . inertie");
		const as = get("chauffage . as");
		const ai = get("chauffage . ai");
		const dh = get("chauffage . dh");
		return createParMois((mois) => {
			if (gv === 0 || dh[mois] === 0) return 0;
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
	evaluate: ({ get }: Context): Totalise<ParMois<number>> => {
		const e = get("chauffage . e");
		const sse = get("enveloppe . sse");
		return totalise(createParMois((m) => sse[m] * e[m] * 1000));
	},
});

const ai = defineRule({
	titre: "Apports internes",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§6.1"] },
	evaluate: ({ get }: Context): Totalise<ParMois<number>> => {
		const sh = get("diagnostic . sh");
		const nadeq = get("ecs . nadeq");
		const nref = get("chauffage . nref");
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
	evaluate: ({ get, situation }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...situation.generateurs
					.filter(
						(item) =>
							s.generateur.isGenerateurChauffage(item) ||
							s.generateur.isGenerateurEcs(item),
					)
					.map((item) => get("generateur . qgen rec", item)),
			),
		),
});

const e = defineRule({
	titre: "Ensoleillement reçu en période de chauffage",
	unite: "kWh/m²",
	source: { texte: "3CL-DPE 2021", sections: ["§6.1"] },
	evaluate: ({ get }: Context): ParMois<number> => {
		const sollicitations = get("climat . sollicitations");
		return createParMois((m) => sollicitations[m].e);
	},
});

const text = defineRule({
	titre: "Température extérieure",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§6.1"] },
	evaluate: ({ get }: Context): ParMois<number | null> => {
		const sollicitations = get("climat . sollicitations");
		return createParMois((m) => sollicitations[m].text);
	},
});

const nref = defineRule({
	titre: "Nombre d'heures de chauffage",
	unite: "h",
	source: { texte: "3CL-DPE 2021", sections: ["§6.1"] },
	evaluate: ({ get, scenario }: Context): Totalise<ParMois<number>> => {
		const sollicitations = get("climat . sollicitations");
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
	evaluate: ({ get, scenario }: Context): Totalise<ParMois<number>> => {
		const sollicitations = get("climat . sollicitations");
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
	evaluate: ({ get }: Context): Totalise<ParMois<number>> => {
		const sollicitations = get("climat . sollicitations");
		return totalise(createParMois((m) => sollicitations[m].dh14));
	},
});

const tcons = defineRule({
	titre: "Température de consigne de chauffage",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.1"] },
	evaluate: ({ scenario }: Context): number => {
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
	evaluate: ({ get, situation }: Context): boolean => {
		const sh = get("chauffage . surface thermique");
		const sh_effet_joule = situation.chauffage.installations
			.filter((item) => get("chauffage . installation . effet joule", item))
			.reduce((acc, { surface }) => acc + surface, 0);
		return sh_effet_joule > sh / 2;
	},
});

const surface_thermique = defineRule({
	titre: "Surface thermique",
	unite: "m²",
	evaluate: ({ situation }: Context): number =>
		situation.chauffage.installations.reduce(
			(acc, { surface }) => acc + surface,
			0,
		),
});

const fut_pac_hybride = defineRule({
	titre: "Facteur d'utilisation du mode PAC",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.4.3"] },
	evaluate: ({ get }: Context): number => {
		switch (get("climat . zone climatique")) {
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

export default {
	chauffage: chauffage,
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
};
