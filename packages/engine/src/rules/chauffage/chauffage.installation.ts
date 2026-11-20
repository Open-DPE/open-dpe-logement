import * as s from "@open-dpe-logement/schemas";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import type { Totalise, ParMois, Performance } from "../../types.js";
import type { Scope as ScopeSysteme } from "./chauffage.systeme.js";

import {
	mergePerformances,
	totalise,
	createParMois,
} from "../../mecanisms/index.js";

import { Energie, ZoneClimatique } from "@open-dpe-logement/schemas/common";
import { TypeChauffage } from "@open-dpe-logement/schemas/chauffage";

type Scope = s.chauffage.installation.Installation;

const installation = defineRule({
	titre: "Données calculées de l'installation de chauffage",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		cef: Performance;
		cep: Performance;
		eges: Performance;
		bch: Totalise<ParMois<number>>;
		cch: number;
		cch_elec: number;
		caux: number;
		caux_dist: number;
		caux_gen: number;
		rdim: number;
		fch: number;
		effet_joule: boolean;
		type: TypeChauffage;
		regulation: boolean;
		mixte: boolean;
		configuration_individuelle: ConfigurationChauffage;
		configuration_collective: ConfigurationChauffage;
	} => ({
		cef: get("chauffage . installation . cef", scope),
		cep: get("chauffage . installation . cep", scope),
		eges: get("chauffage . installation . eges", scope),
		bch: get("chauffage . installation . bch", scope),
		cch: get("chauffage . installation . cch", scope),
		cch_elec: get("chauffage . installation . cch . elec", scope),
		caux: get("chauffage . installation . caux", scope),
		caux_dist: get("chauffage . installation . caux . dist", scope),
		caux_gen: get("chauffage . installation . caux . gen", scope),
		rdim: get("chauffage . installation . rdim", scope),
		fch: get("chauffage . installation . fch", scope),
		effet_joule: get("chauffage . installation . effet joule", scope),
		type: get("chauffage . installation . type", scope),
		regulation: get("chauffage . installation . regulation", scope),
		mixte: get("chauffage . installation . mixte", scope),
		configuration_individuelle: get(
			"chauffage . installation . configuration individuelle",
			scope,
		),
		configuration_collective: get(
			"chauffage . installation . configuration collective",
			scope,
		),
	}),
});

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("chauffage . installation . systemes", scope).map((item) =>
				get("chauffage . systeme . cef", item),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("chauffage . installation . systemes", scope).map((item) =>
				get("chauffage . systeme . cep", item),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("chauffage . installation . systemes", scope).map((item) =>
				get("chauffage . systeme . eges", item),
			),
		),
});

const bch = defineRule({
	titre: "Besoin de chauffage proratisé",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§9"] },
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const bch = get("chauffage . bch");
		const rdim = get("chauffage . installation . rdim", scope);
		return totalise(createParMois((m) => bch[m] * rdim));
	},
});

const cch = defineRule({
	titre: "Consommation de chauffage",
	unite: "kWh/an",
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("chauffage . installation . systemes", scope).reduce(
			(acc, item) => acc + get("chauffage . systeme . cch", item),
			0,
		),
});

const cch_elec = defineRule({
	titre: "Consommation électrique de chauffage",
	unite: "kWh/an",
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("chauffage . installation . systemes", scope).reduce(
			(acc, item) => acc + get("chauffage . systeme . cch . elec", item),
			0,
		),
});

const caux = defineRule({
	titre: "Consommation des auxiliaires",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1", "§15.2.3"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("chauffage . installation . systemes", scope).reduce(
			(acc, item) => acc + get("chauffage . systeme . caux", item),
			0,
		),
});

const caux_dist = defineRule({
	titre: "Consommation des auxiliaires de distribution",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("chauffage . installation . systemes", scope).reduce(
			(acc, item) => acc + get("chauffage . systeme . caux . dist", item),
			0,
		),
});

const caux_gen = defineRule({
	titre: "Consommation des auxiliaires de génération",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1.1"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("chauffage . installation . systemes", scope).reduce(
			(acc, item) => acc + get("chauffage . systeme . caux . gen", item),
			0,
		),
});

const rdim = defineRule({
	titre: "Ratio de dimensionnement",
	source: { texte: "3CL-DPE 2021", sections: ["§9.10"] },
	evaluate: ({ get }: Context, { surface }: Scope): number =>
		surface / get("chauffage . surface thermique"),
});

const fch = defineRule({
	titre: "Facteur de couverture solaire",
	source: { texte: "3CL-DPE 2021", sections: ["§9.2"] },
	evaluate: (
		{ get, situation }: Context,
		{ solaire_thermique }: Scope,
	): number => {
		if (!solaire_thermique) return 0;
		if (situation.batiment.type === s.batiment.TypeBatiment.immeuble) return 0;
		if (solaire_thermique.fch) return solaire_thermique.fch;

		switch (get("climat . zone climatique")) {
			case ZoneClimatique.H1a:
				return 0.25;
			case ZoneClimatique.H1b:
				return 0.22;
			case ZoneClimatique.H1c:
				return 0.28;
			case ZoneClimatique.H2a:
				return 0.34;
			case ZoneClimatique.H2b:
				return 0.33;
			case ZoneClimatique.H2c:
				return 0.38;
			case ZoneClimatique.H2d:
				return 0.39;
			case ZoneClimatique.H3:
				return 0.52;
		}
	},
});

const effet_joule = defineRule({
	titre: "Installation chauffée par effet joule",
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/46" },
	],
	evaluate: ({ get }: Context, scope: Scope): boolean => {
		switch (get("chauffage . installation . type", scope)) {
			case TypeChauffage.central:
				return scope.systemes
					.filter((item) => s.chauffage.systeme.isSystemeCentral(item))
					.some(({ generateur }) => generateur.energie === Energie.electricite);

			case TypeChauffage.divise: {
				const systemes_electrique = scope.systemes.filter(
					({ generateur }) => generateur.energie === Energie.electricite,
				);
				return systemes_electrique.length > scope.systemes.length / 2;
			}
		}
	},
});

const type = defineRule({
	titre: "Type de chauffage",
	evaluate: (ctx: Context, { systemes }: Scope): TypeChauffage =>
		systemes.some((item) => s.chauffage.systeme.isSystemeCentral(item))
			? TypeChauffage.central
			: TypeChauffage.divise,
});

const regulation = defineRule({
	titre: "Régulation pièce par pièce",
	evaluate: (ctx: Context, scope: Scope): boolean => {
		switch (scope.regulation) {
			case s.chauffage.installation.TypeRegulation.avec_detection_presence:
			case s.chauffage.installation.TypeRegulation.sans_detection_presence:
				return true;
			default:
				return false;
		}
	},
});

const mixte = defineRule({
	titre: "Installation mixte individuelle / collective",
	evaluate: (ctx: Context, scope: Scope): boolean => {
		return (
			scope.systemes.some(
				(item) =>
					s.chauffage.systeme.isSystemeCentral(item) &&
					item.generateur.position.generateur_collectif,
			) &&
			scope.systemes.some(
				(item) =>
					s.chauffage.systeme.isSystemeCentral(item) &&
					!item.generateur.position.generateur_collectif,
			)
		);
	},
});

export type ConfigurationChauffage = {
	pac_ou_chaudiere_releve_chaudiere_bois: boolean;
	chaudiere_releve_pac: boolean;
};

const configuration_individuelle = defineRule({
	titre: "Configuration individuelle",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.4.1", "§9.1.4.2"] },
	evaluate: ({ get }: Context, scope: Scope): ConfigurationChauffage =>
		get("chauffage . installation . configuration", {
			...scope,
			collectif: false,
		}),
});

const configuration_collective = defineRule({
	titre: "Configuration collective",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.4.1", "§9.1.4.2"] },
	evaluate: ({ get }: Context, scope: Scope): ConfigurationChauffage =>
		get("chauffage . installation . configuration", {
			...scope,
			collectif: true,
		}),
});

const configuration = defineRule({
	titre: "Configuration de chauffage",
	prive: true,
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.4.1", "§9.1.4.2"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/66" },
	],
	evaluate: (
		{ get }: Context,
		scope: Scope & { collectif: boolean },
	): ConfigurationChauffage => {
		let config = {
			pac_ou_chaudiere_releve_chaudiere_bois: false,
			chaudiere_releve_pac: false,
		};

		switch (get("chauffage . installation . type", scope)) {
			case TypeChauffage.divise:
				return config;
			case TypeChauffage.central: {
				const systemes = scope.systemes.filter(
					(item) =>
						s.chauffage.systeme.isSystemeCentral(item) &&
						item.generateur.position.generateur_collectif === scope.collectif,
				);
				const pac = systemes.filter((item) =>
					s.generateur.isPacGeothermique(item.generateur),
				).length;
				const chaudieres_bois = systemes.filter((item) =>
					s.generateur.isChaudiereBois(item.generateur),
				).length;
				const chaudieres = systemes.filter(
					(item) =>
						s.generateur.isChaudiere(item.generateur) &&
						!s.generateur.isChaudiereBois(item.generateur),
				).length;

				config.pac_ou_chaudiere_releve_chaudiere_bois =
					systemes.length > 0 &&
					pac + chaudieres_bois + chaudieres === systemes.length &&
					chaudieres_bois > 0 &&
					pac + chaudieres > 0;

				config.chaudiere_releve_pac =
					!config.pac_ou_chaudiere_releve_chaudiere_bois &&
					systemes.length > 0 &&
					pac + chaudieres === systemes.length &&
					pac > 0 &&
					chaudieres > 0;

				return config;
			}
		}
	},
});

const systems = defineRule({
	titre: "Systèmes de chauffage",
	prive: true,
	evaluate: (ctx: Context, scope: Scope): ScopeSysteme[] =>
		scope.systemes.map((item) => ({ ...item, installation: scope })),
});

export default {
	"chauffage . installation": installation,
	"chauffage . installation . cef": cef,
	"chauffage . installation . cep": cep,
	"chauffage . installation . eges": eges,
	"chauffage . installation . bch": bch,
	"chauffage . installation . cch": cch,
	"chauffage . installation . cch . elec": cch_elec,
	"chauffage . installation . caux": caux,
	"chauffage . installation . caux . dist": caux_dist,
	"chauffage . installation . caux . gen": caux_gen,
	"chauffage . installation . rdim": rdim,
	"chauffage . installation . fch": fch,
	"chauffage . installation . effet joule": effet_joule,
	"chauffage . installation . type": type,
	"chauffage . installation . regulation": regulation,
	"chauffage . installation . mixte": mixte,
	"chauffage . installation . configuration individuelle":
		configuration_individuelle,
	"chauffage . installation . configuration collective":
		configuration_collective,
	"chauffage . installation . configuration": configuration,
	"chauffage . installation . systemes": systems,
};
