import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { mergePerformances } from "../../mecanisms/index.js";
import type { Consommation, Performance } from "../../types.js";

import {
	ZoneClimatique,
	Usage,
	UsageElectricite,
	Energie,
} from "@open-dpe-logement/schemas/common";

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context): Performance =>
		mergePerformances(
			...evalue("eclairage . consommations").map((c) => evalue("cef", c)),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context): Performance =>
		mergePerformances(
			...evalue("eclairage . consommations").map((c) => evalue("cep", c)),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context): Performance =>
		mergePerformances(
			...evalue("eclairage . consommations").map((c) => evalue("eges", c)),
		),
});

const consommations = defineRule({
	titre: "Liste des consommations",
	prive: true,
	formule: ({ evalue }: Context): Consommation[] => [
		{
			usage: Usage.eclairage,
			usage_enr: UsageElectricite.eclairage,
			energie: Energie.electricite,
			cef: evalue("eclairage . cecl"),
		},
	],
});

const cecl = defineRule({
	titre: "Consommation conventionnelle d'éclairage",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.1"] },
	formule: ({ evalue }: Context): number => {
		const nhecl = evalue("eclairage . nhecl");
		const sh = evalue("diagnostic . sh");
		const c = evalue("eclairage . c");
		const pecl = evalue("eclairage . pecl");
		return (c * pecl * nhecl * sh) / 1000;
	},
});

const pecl = defineRule({
	titre: "Puissance conventionnelle d'éclairage",
	unite: "W/m²",
	source: { texte: "3CL-DPE 2021", sections: ["§16.1"] },
	formule: ({ evalue }: Context): number => 1.4,
});

const c = defineRule({
	titre:
		"Coefficient correspondant au taux d'utilisation de l'éclairage en l'absence d'éclairage naturel",
	source: { texte: "3CL-DPE 2021", sections: ["§16.1"] },
	formule: ({ evalue }: Context): number => 0.9,
});

const nhecl = defineRule({
	titre: "Nombre d'heures d'éclairage",
	unite: "h/an",
	source: { texte: "3CL-DPE 2021", sections: ["§16.1"] },
	formule: ({ evalue }: Context): number => {
		switch (evalue("climat . zone climatique")) {
			case ZoneClimatique.H1a:
				return 1500;
			case ZoneClimatique.H1b:
				return 1445;
			case ZoneClimatique.H1c:
				return 1476;
			case ZoneClimatique.H2a:
				return 1500;
			case ZoneClimatique.H2b:
				return 1531;
			case ZoneClimatique.H2c:
				return 1566;
			case ZoneClimatique.H2d:
				return 1566;
			case ZoneClimatique.H3:
				return 1506;
		}
	},
});

export default {
	"eclairage . cef": cef,
	"eclairage . cep": cep,
	"eclairage . eges": eges,
	"eclairage . consommations": consommations,
	"eclairage . cecl": cecl,
	"eclairage . pecl": pecl,
	"eclairage . c": c,
	"eclairage . nhecl": nhecl,
};
