import { UsageElectricite } from "@open-dpe-logement/schemas/common";
import { TypeBatiment } from "@open-dpe-logement/schemas/batiment";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { totalise, mergeParMois } from "../../mecanisms/index.js";
import type { Totalise, ParMois, ParUsageElectricite } from "../../types.js";
import tables from "../../tables/index.js";

const production = defineRule({
	titre: "Données calculées de la production d'électricité",
	evaluate: ({
		get,
	}: Context): {
		epv: ParMois<number>;
		ppv: Totalise<ParMois<number>>;
		tap: number;
		tcv: number;
		tapl: number;
		taplp: Totalise<ParUsageElectricite<number>>;
		celec: Totalise<ParUsageElectricite<number>>;
		celec_ac: Totalise<ParUsageElectricite<number>>;
	} => ({
		epv: get("production . epv"),
		ppv: get("production . ppv"),
		tap: get("production . tap"),
		tcv: get("production . tcv"),
		tapl: get("production . tapl"),
		taplp: get("production . taplp"),
		celec: get("production . celec"),
		celec_ac: get("production . celec ac"),
	}),
});

const epv = defineRule({
	titre: "Ensoleillement",
	unite: "kWh/m²",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: ({ get }: Context): ParMois<number> =>
		tables["production . epv"].get({
			zone_climatique: get("climat . zone climatique"),
		}),
});

const ppv = defineRule({
	titre: "Production d'électricité photovoltaïque",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: ({ get, situation }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...situation.production.panneaux_photovoltaiques.map((item) =>
					get("production . panneau photovoltaique . ppv", item),
				),
			),
		),
});

const tap = defineRule({
	titre: "Taux d'auto-production",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: ({ get }: Context): number => {
		const tcv = get("production . tcv");
		const tapl = get("production . tapl");
		return 1 / (1 / tcv + 1 / tapl);
	},
});

const tcv = defineRule({
	titre: "Taux de couverture photovoltaïque",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: ({ get }: Context): number => {
		const ppv = get("production . ppv").total;
		const celec = get("production . celec").total;
		return ppv / celec;
	},
});

const tapl = defineRule({
	titre: "Coefficient de calage",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: ({ get }: Context): number => {
		const celec = get("production . celec").total;
		const taplp = get("production . taplp").total;
		return taplp / celec;
	},
});

const taplp = defineRule({
	titre: "Autoproduction partielle pondérée par usage",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: ({ get }: Context): Totalise<ParUsageElectricite<number>> => {
		const celec = get("production . celec");
		return totalise(createParUsageElectricite((u) => TAPLP[u] * celec[u]));
	},
});

const celec = defineRule({
	titre: "Consommations d'électricité par usage",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: ({
		get,
		situation,
	}: Context): Totalise<ParUsageElectricite<number>> => {
		const parUsage = {
			chauffage: get("chauffage . cch . elec") + get("chauffage . caux . gen"),
			ecs: get("ecs . cecs . elec") + get("ecs . caux . gen"),
			refroidissement: get("refroidissement . cfr . elec"),
			eclairage: get("eclairage . cecl"),
			auxiliaires_ventilation: get("ventilation . caux"),
			auxiliaires_distribution:
				get("chauffage . caux . dist") +
				get("ecs . caux . dist") +
				get("refroidissement . caux . dist"),
			autres:
				situation.batiment.type === TypeBatiment.maison
					? 29 * get("diagnostic . sh")
					: 28.1 * get("diagnostic . sh"),
		};
		return {
			...parUsage,
			total: Object.values(parUsage).reduce((a, b) => a + b, 0),
		};
	},
});

const celec_ac = defineRule({
	titre: "Autoconsommation électrique d'origine photovoltaïque par usage",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	evaluate: ({ get }: Context): Totalise<ParUsageElectricite<number>> => {
		const celec = get("production . celec").total;
		const tap = get("production . tap");
		const tapl = get("production . tapl");
		const taplp = get("production . taplp");
		const total = celec * tap;
		const parUsage = createParUsageElectricite(
			(u) => total * (taplp[u] / (tapl * celec)),
		);
		return { ...parUsage, total };
	},
});

const TAPLP: ParUsageElectricite<number> = {
	chauffage: 0.02,
	refroidissement: 0.25,
	ecs: 0.05,
	eclairage: 0.05,
	auxiliaires_ventilation: 0.5,
	auxiliaires_distribution: 0.1,
	autres: 0.45,
};

const createParUsageElectricite = <T>(
	fn: (usage: UsageElectricite) => T,
): ParUsageElectricite<T> =>
	Object.fromEntries(
		Object.values(UsageElectricite).map((usage) => [usage, fn(usage)]),
	) as ParUsageElectricite<T>;

export default {
	production,
	"production . epv": epv,
	"production . ppv": ppv,
	"production . tap": tap,
	"production . tcv": tcv,
	"production . tapl": tapl,
	"production . taplp": taplp,
	"production . celec": celec,
	"production . celec ac": celec_ac,
};
