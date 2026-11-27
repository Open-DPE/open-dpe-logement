import { UsageElectricite } from "@open-dpe-logement/schemas/common";
import { TypeBatiment } from "@open-dpe-logement/schemas/batiment";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { totalise, mergeParMois } from "../../mecanisms/index.js";
import type { Totalise, ParMois, ParUsageElectricite } from "../../types.js";
import tables from "../../tables/index.js";

const epv = defineRule({
	titre: "Ensoleillement",
	unite: "kWh/m²",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	formule: ({ evalue }: Context): ParMois<number> =>
		tables["production . epv"].get({
			zone_climatique: evalue("climat . zone climatique"),
		}),
});

const ppv = defineRule({
	titre: "Production d'électricité photovoltaïque",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	formule: ({ evalue, situation }: Context): Totalise<ParMois<number>> =>
		totalise(
			mergeParMois(
				...situation.production.panneaux_photovoltaiques.map((item) =>
					evalue("production . panneau photovoltaique . ppv", item),
				),
			),
		),
});

const tap = defineRule({
	titre: "Taux d'auto-production",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	formule: ({ evalue }: Context): number => {
		const tcv = evalue("production . tcv");
		const tapl = evalue("production . tapl");
		return 1 / (1 / tcv + 1 / tapl);
	},
});

const tcv = defineRule({
	titre: "Taux de couverture photovoltaïque",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	formule: ({ evalue }: Context): number => {
		const ppv = evalue("production . ppv").total;
		const celec = evalue("production . celec").total;
		return ppv / celec;
	},
});

const tapl = defineRule({
	titre: "Coefficient de calage",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	formule: ({ evalue }: Context): number => {
		const celec = evalue("production . celec").total;
		const taplp = evalue("production . taplp").total;
		return taplp / celec;
	},
});

const taplp = defineRule({
	titre: "Autoproduction partielle pondérée par usage",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	formule: ({ evalue }: Context): Totalise<ParUsageElectricite<number>> => {
		const celec = evalue("production . celec");
		return totalise(createParUsageElectricite((u) => TAPLP[u] * celec[u]));
	},
});

const celec = defineRule({
	titre: "Consommations d'électricité par usage",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.2"] },
	formule: ({
		evalue,
		situation,
	}: Context): Totalise<ParUsageElectricite<number>> => {
		const parUsage = {
			chauffage:
				evalue("chauffage . cch . elec") + evalue("chauffage . caux . gen"),
			ecs: evalue("ecs . cecs . elec") + evalue("ecs . caux . gen"),
			refroidissement: evalue("refroidissement . cfr . elec"),
			eclairage: evalue("eclairage . cecl"),
			auxiliaires_ventilation: evalue("ventilation . caux"),
			auxiliaires_distribution:
				evalue("chauffage . caux . dist") +
				evalue("ecs . caux . dist") +
				evalue("refroidissement . caux . dist"),
			autres:
				situation.batiment.type === TypeBatiment.maison
					? 29 * evalue("diagnostic . sh")
					: 28.1 * evalue("diagnostic . sh"),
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
	formule: ({ evalue }: Context): Totalise<ParUsageElectricite<number>> => {
		const celec = evalue("production . celec").total;
		const tap = evalue("production . tap");
		const tapl = evalue("production . tapl");
		const taplp = evalue("production . taplp");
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
	"production . epv": epv,
	"production . ppv": ppv,
	"production . tap": tap,
	"production . tcv": tcv,
	"production . tapl": tapl,
	"production . taplp": taplp,
	"production . celec": celec,
	"production . celec ac": celec_ac,
};
