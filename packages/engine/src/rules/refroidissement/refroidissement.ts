import { Inertie } from "@open-dpe-logement/schemas/enveloppe";
import { Scenario } from "@open-dpe-logement/schemas/common";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import type { Totalise, ParMois, Performance } from "../../types.js";

import {
	mergePerformances,
	totalise,
	createParMois,
} from "../../mecanisms/index.js";

const refroidissement = defineRule({
	titre: "Données de refroidissement calculées",
	evaluate: ({
		get,
	}: Context): {
		cef: Performance;
		cep: Performance;
		eges: Performance;
		cfr: number;
		cfr_elec: number;
		caux: number;
		caux_dist: number;
		bfr: Totalise<ParMois<number>>;
		fut: ParMois<number>;
		as: Totalise<ParMois<number>>;
		ai: Totalise<ParMois<number>>;
		rbth: ParMois<number>;
		text_moy: ParMois<number | null>;
		nref: Totalise<ParMois<number>>;
		tint: number;
		t: number;
		cin: number;
		ratio_couverture: number;
		surface_refroidie: number;
	} => ({
		cef: get("refroidissement . cef"),
		cep: get("refroidissement . cep"),
		eges: get("refroidissement . eges"),
		cfr: get("refroidissement . cfr"),
		cfr_elec: get("refroidissement . cfr . elec"),
		caux: get("refroidissement . caux"),
		caux_dist: get("refroidissement . caux . dist"),
		bfr: get("refroidissement . bfr"),
		fut: get("refroidissement . fut"),
		as: get("refroidissement . as"),
		ai: get("refroidissement . ai"),
		rbth: get("refroidissement . rbth"),
		text_moy: get("refroidissement . text moy"),
		nref: get("refroidissement . nref"),
		tint: get("refroidissement . tint"),
		t: get("refroidissement . t"),
		cin: get("refroidissement . cin"),
		ratio_couverture: get("refroidissement . ratio couverture"),
		surface_refroidie: get("refroidissement . surface refroidie"),
	}),
});

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get, situation }: Context): Performance =>
		mergePerformances(
			...situation.refroidissement.installations.map((item) =>
				get("refroidissement . installation . cef", item),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get, situation }: Context): Performance =>
		mergePerformances(
			...situation.refroidissement.installations.map((item) =>
				get("refroidissement . installation . cep", item),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get, situation }: Context): Performance =>
		mergePerformances(
			...situation.refroidissement.installations.map((item) =>
				get("refroidissement . installation . eges", item),
			),
		),
});

const cfr = defineRule({
	titre: "Consommation de froid",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["10.3"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.refroidissement.installations.reduce(
			(acc, item) => acc + get("refroidissement . installation . cfr", item),
			0,
		),
});

const cfr_elec = defineRule({
	titre: "Consommation électrique de froid",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.refroidissement.installations.reduce(
			(acc, item) =>
				acc + get("refroidissement . installation . cfr . elec", item),
			0,
		),
});

const caux = defineRule({
	titre: "Consommation des auxiliaires de refroidissement",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2", "§17.2.2.4"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.refroidissement.installations.reduce(
			(acc, item) => acc + get("refroidissement . installation . caux", item),
			0,
		),
});

const caux_dist = defineRule({
	titre: "Consommation des auxiliaires de distribution",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2", "§17.2.2.4"] },
	evaluate: ({ get, situation }: Context): number =>
		situation.refroidissement.installations.reduce(
			(acc, item) =>
				acc + get("refroidissement . installation . caux . dist", item),
			0,
		),
});

const bfr = defineRule({
	titre: "Besoins de refroidissement",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§6", "§10.1", "§10.2"] },
	evaluate: ({ get }: Context): Totalise<ParMois<number>> => {
		const gv = get("enveloppe . gv");
		const tint = get("refroidissement . tint");
		const as = get("refroidissement . as");
		const ai = get("refroidissement . ai");
		const fut = get("refroidissement . fut");
		const rbth = get("refroidissement . rbth");
		const text_moy = get("refroidissement . text moy");
		const nref = get("refroidissement . nref");
		return totalise(
			createParMois((m) => {
				if (1 / 2 > rbth[m]) return 0;
				if (text_moy[m] === null) return 0;
				return (
					(as[m] + ai[m]) / 1000 -
					fut[m] * (gv / 1000) * (tint - text_moy[m]) * nref[m]
				);
			}),
		);
	},
});

const fut = defineRule({
	titre: "Facteur d'utilisation des apports gratuits",
	source: { texte: "3CL-DPE 2021", sections: ["§6"] },
	evaluate: ({ get }: Context): ParMois<number> => {
		const t = get("refroidissement . t");
		const rbth = get("refroidissement . rbth");
		const a = 1 + t / 15;
		return createParMois((m) => {
			if (rbth[m] > 0 && rbth[m] != 1)
				return (1 - rbth[m] ** -a) / (1 - rbth[m] ** (-a - 1));
			else if (rbth[m] == 1) return a / (a + 1);
			else return 0;
		});
	},
});

const rbth = defineRule({
	titre: "Ratio de bilan thermique",
	source: { texte: "3CL-DPE 2021", sections: ["§6"] },
	evaluate: ({ get }: Context): ParMois<number> => {
		const gv = get("enveloppe . gv");
		const nref = get("refroidissement . nref");
		const tint = get("refroidissement . tint");
		const text_moy = get("refroidissement . text moy");
		const as = get("refroidissement . as");
		const ai = get("refroidissement . ai");
		return createParMois((m) => {
			if (text_moy[m] === null) return 0;
			let rbth = gv * (text_moy[m] - tint) * nref[m];
			rbth = rbth > 0 ? (as[m] + ai[m]) / rbth : 0;
			return rbth >= 0 ? rbth : 0;
		});
	},
});

const as = defineRule({
	titre: "Apports solaires",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§6"] },
	evaluate: ({ get }: Context): Totalise<ParMois<number>> => {
		const sse = get("enveloppe . sse");
		const e = get("refroidissement . e");
		return totalise(createParMois((m) => sse[m] * e[m] * 1000));
	},
});

const ai = defineRule({
	titre: "Apports internes",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§6"] },
	evaluate: ({ get }: Context): Totalise<ParMois<number>> => {
		const sh = get("diagnostic . sh");
		const nadeq = get("ecs . nadeq");
		const nref = get("refroidissement . nref");
		return totalise(
			createParMois(
				(m) => ((3.18 + 0.34) * sh + 90 * (132 / 168) * nadeq) * nref[m],
			),
		);
	},
});

const e = defineRule({
	titre: "Ensoleillement reçu en période de refroidissement",
	unite: "kWh/m²/mois",
	source: { texte: "3CL-DPE 2021", sections: ["§6"] },
	evaluate: ({ get, scenario }: Context): ParMois<number> => {
		const sollicitations = get("climat . sollicitations");
		return createParMois((m) => {
			switch (scenario) {
				case Scenario.conventionnel:
					return sollicitations[m].efr28;
				case Scenario.depensier:
					return sollicitations[m].efr26;
			}
		});
	},
});

const text_moy = defineRule({
	titre: "Température extérieure moyenne en période de refroidissement",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§10.2"] },
	evaluate: ({ get, scenario }: Context): ParMois<number | null> => {
		const sollicitations = get("climat . sollicitations");
		return createParMois((m) => {
			switch (scenario) {
				case Scenario.conventionnel:
					return sollicitations[m].textmoy28;
				case Scenario.depensier:
					return sollicitations[m].textmoy26;
			}
		});
	},
});

const nref = defineRule({
	titre: "Nombre d'heures de refroidissement",
	unite: "h/mois",
	source: { texte: "3CL-DPE 2021", sections: ["§10.2"] },
	evaluate: ({ get, scenario }: Context): Totalise<ParMois<number>> => {
		const sollicitations = get("climat . sollicitations");
		return totalise(
			createParMois((m) => {
				switch (scenario) {
					case Scenario.conventionnel:
						return sollicitations[m].nref28;
					case Scenario.depensier:
						return sollicitations[m].nref26;
				}
			}),
		);
	},
});

const tint = defineRule({
	titre: "Température de consigne de refroidissement",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§10.2"] },
	evaluate: ({ scenario }: Context): number => {
		switch (scenario) {
			case Scenario.conventionnel:
				return 28;
			case Scenario.depensier:
				return 26;
		}
	},
});

const t = defineRule({
	titre: "Constante de temps de la zone pour le refroidissement",
	unite: "h",
	source: { texte: "3CL-DPE 2021", sections: ["§10.2"] },
	evaluate: ({ get }: Context): number => {
		const gv = get("enveloppe . gv");
		const cin = get("refroidissement . cin");
		return gv > 0 ? cin / (3600 * gv) : 0;
	},
});

const cin = defineRule({
	titre: "Capacité thermique intérieure efficace de la zone",
	unite: "J/K",
	source: { texte: "3CL-DPE 2021", sections: ["§10.2"] },
	evaluate: ({ get }: Context): number => {
		const sh = get("diagnostic . sh");
		switch (get("enveloppe . inertie")) {
			case Inertie.legere:
				return 110000 * sh;
			case Inertie.moyenne:
				return 165000 * sh;
			case Inertie.lourde:
				return 260000 * sh;
			case Inertie.tres_lourde:
				return 260000 * sh;
		}
	},
});

const ratio_couverture = defineRule({
	titre: "Ratio de couverture",
	source: { texte: "3CL-DPE 2021", sections: ["§10.3"] },
	evaluate: ({ get }: Context): number => {
		const sh = get("diagnostic . sh");
		const sh_fr = get("refroidissement . surface refroidie");
		return Math.min(1, sh_fr / sh);
	},
});

const surface_refroidie = defineRule({
	titre: "Surface de refroidissement",
	unite: "m²",
	source: { texte: "3CL-DPE 2021", sections: ["§10.3"] },
	evaluate: ({ situation }: Context): number =>
		situation.refroidissement.installations.reduce(
			(acc, { surface }) => acc + surface,
			0,
		),
});

export default {
	refroidissement,
	"refroidissement . cef": cef,
	"refroidissement . cep": cep,
	"refroidissement . eges": eges,
	"refroidissement . cfr": cfr,
	"refroidissement . cfr . elec": cfr_elec,
	"refroidissement . caux": caux,
	"refroidissement . caux . dist": caux_dist,
	"refroidissement . bfr": bfr,
	"refroidissement . fut": fut,
	"refroidissement . rbth": rbth,
	"refroidissement . ai": ai,
	"refroidissement . as": as,
	"refroidissement . e": e,
	"refroidissement . text moy": text_moy,
	"refroidissement . nref": nref,
	"refroidissement . tint": tint,
	"refroidissement . t": t,
	"refroidissement . cin": cin,
	"refroidissement . ratio couverture": ratio_couverture,
	"refroidissement . surface refroidie": surface_refroidie,
};
