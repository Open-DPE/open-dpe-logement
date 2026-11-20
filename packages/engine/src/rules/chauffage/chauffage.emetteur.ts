import * as s from "@open-dpe-logement/schemas";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";

type Scope = s.chauffage.emetteur.Emetteur;

const emetteur = defineRule({
	titre: "Données calculées de l'émetteur",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		delta_pem: number;
		fcot: number;
		dtheta_dim: number;
	} => ({
		delta_pem: get("chauffage . emetteur . delta pem", scope),
		fcot: get("chauffage . emetteur . fcot", scope),
		dtheta_dim: get("chauffage . emetteur . dtheta dim", scope),
	}),
});

const delta_pem = defineRule({
	titre: "Perte de charge de l'émetteur",
	unite: "kPa",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.1"] },
	evaluate: (ctx: Context, { type }: Scope): number => {
		switch (type) {
			case s.chauffage.emetteur.TypeEmetteur.radiateur_bitube:
			case s.chauffage.emetteur.TypeEmetteur.radiateur:
				return 10;
			case s.chauffage.emetteur.TypeEmetteur.plancher_chauffant:
			case s.chauffage.emetteur.TypeEmetteur.plafond_chauffant:
				return 15;
			case s.chauffage.emetteur.TypeEmetteur.radiateur_monotube:
				return 30;
			case s.chauffage.emetteur.TypeEmetteur.autres:
				return 35;
		}
	},
});

const fcot = defineRule({
	titre: "Facteur de correction",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.1"] },
	evaluate: (ctx: Context, { type }: Scope): number => {
		switch (type) {
			case s.chauffage.emetteur.TypeEmetteur.plancher_chauffant:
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
	evaluate: ({ get }: Context, scope: Scope): number => {
		switch (get("chauffage . emetteur . temperature distribution", scope)) {
			case s.chauffage.emetteur.TemperatureDistribution.haute:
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
	evaluate: (
		ctx: Context,
		{ temperature_distribution }: Scope,
	): s.chauffage.emetteur.TemperatureDistribution =>
		temperature_distribution ??
		s.chauffage.emetteur.TemperatureDistribution.haute,
});

const annee_installation = defineRule({
	titre: "Année d'installation",
	export: false,
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.5"] },
	evaluate: ({ situation }: Context, { annee_installation }: Scope): number =>
		annee_installation ?? situation.batiment.annee_construction,
});

export default {
	"chauffage . emetteur": emetteur,
	"chauffage . emetteur . delta pem": delta_pem,
	"chauffage . emetteur . fcot": fcot,
	"chauffage . emetteur . dtheta dim": dtheta_dim,
	"chauffage . emetteur . temperature distribution": temperature_distribution,
	"chauffage . emetteur . annee installation": annee_installation,
};
