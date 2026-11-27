import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";

import {
	type Emetteur,
	TypeEmetteur,
	TemperatureDistribution,
} from "@open-dpe-logement/schemas/chauffage/emetteur";

export type Scope = Emetteur;

const delta_pem = defineRule({
	titre: "Perte de charge de l'émetteur",
	unite: "kPa",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.1"] },
	formule: (ctx: Context, { type }: Scope): number => {
		switch (type) {
			case TypeEmetteur.radiateur_bitube:
			case TypeEmetteur.radiateur:
				return 10;
			case TypeEmetteur.plancher_chauffant:
			case TypeEmetteur.plafond_chauffant:
				return 15;
			case TypeEmetteur.radiateur_monotube:
				return 30;
			case TypeEmetteur.autres:
				return 35;
		}
	},
});

const fcot = defineRule({
	titre: "Facteur de correction",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.1"] },
	formule: (ctx: Context, { type }: Scope): number => {
		switch (type) {
			case TypeEmetteur.plancher_chauffant:
				return 0.156;
			default:
				return 0.802;
		}
	},
});

const dtheta_dim = defineRule({
	titre: "Chute nominale de température de dimensionnement",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.1"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		switch (evalue("chauffage . emetteur . temperature distribution", scope)) {
			case TemperatureDistribution.haute:
				return 15;
			default:
				return 7.5;
		}
	},
});

const temperature_distribution = defineRule({
	titre: "Température de distribution",
	export: false,
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	formule: (
		ctx: Context,
		{ temperature_distribution }: Scope,
	): TemperatureDistribution =>
		temperature_distribution ?? TemperatureDistribution.haute,
});

const annee_installation = defineRule({
	titre: "Année d'installation",
	export: false,
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.5"] },
	formule: ({ situation }: Context, { annee_installation }: Scope): number =>
		annee_installation ?? situation.batiment.annee_construction,
});

export default {
	"chauffage . emetteur . delta pem": delta_pem,
	"chauffage . emetteur . fcot": fcot,
	"chauffage . emetteur . dtheta dim": dtheta_dim,
	"chauffage . emetteur . temperature distribution": temperature_distribution,
	"chauffage . emetteur . annee installation": annee_installation,
};
