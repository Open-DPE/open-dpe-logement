import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import type { Totalise, ParMois, Performance } from "../../types.js";
import type { Scope as ScopeSysteme } from "./chauffage.systeme.js";

import {
	mergePerformances,
	totalise,
	createParMois,
} from "../../mecanisms/index.js";

import { ZoneClimatique } from "@open-dpe-logement/schemas/common";
import { TypeBatiment } from "@open-dpe-logement/schemas/batiment";
import { TypeChauffage } from "@open-dpe-logement/schemas/chauffage";

import {
	isEmetteurElectrique,
	isGenerateurAirChaudElectrique,
	isPacGeothermique,
	isChaudiereBois,
	isChaudiere,
} from "@open-dpe-logement/schemas/generateur";

import {
	type Installation,
	TypeRegulation,
} from "@open-dpe-logement/schemas/chauffage/installation";
import {
	Role,
	isSystemeCentral,
} from "@open-dpe-logement/schemas/chauffage/systeme";

type Scope = Installation;

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("chauffage . installation . systemes", scope).map((item) =>
				evalue("chauffage . systeme . cef", item),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("chauffage . installation . systemes", scope).map((item) =>
				evalue("chauffage . systeme . cep", item),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("chauffage . installation . systemes", scope).map((item) =>
				evalue("chauffage . systeme . eges", item),
			),
		),
});

const bch = defineRule({
	titre: "Besoin de chauffage proratisé",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§9"] },
	formule: ({ evalue }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const bch = evalue("chauffage . bch");
		const rdim = evalue("chauffage . installation . rdim", scope);
		return totalise(createParMois((m) => bch[m] * rdim));
	},
});

const cch = defineRule({
	titre: "Consommation de chauffage",
	unite: "kWh/an",
	formule: ({ evalue }: Context, scope: Scope): number =>
		evalue("chauffage . installation . systemes", scope).reduce(
			(acc, item) => acc + evalue("chauffage . systeme . cch", item),
			0,
		),
});

const cch_elec = defineRule({
	titre: "Consommation électrique de chauffage",
	unite: "kWh/an",
	formule: ({ evalue }: Context, scope: Scope): number =>
		evalue("chauffage . installation . systemes", scope).reduce(
			(acc, item) => acc + evalue("chauffage . systeme . cch . elec", item),
			0,
		),
});

const caux = defineRule({
	titre: "Consommation des auxiliaires",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1", "§15.2.3"] },
	formule: ({ evalue }: Context, scope: Scope): number =>
		evalue("chauffage . installation . systemes", scope).reduce(
			(acc, item) => acc + evalue("chauffage . systeme . caux", item),
			0,
		),
});

const caux_dist = defineRule({
	titre: "Consommation des auxiliaires de distribution",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2"] },
	formule: ({ evalue }: Context, scope: Scope): number =>
		evalue("chauffage . installation . systemes", scope).reduce(
			(acc, item) => acc + evalue("chauffage . systeme . caux . dist", item),
			0,
		),
});

const caux_gen = defineRule({
	titre: "Consommation des auxiliaires de génération",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1.1"] },
	formule: ({ evalue }: Context, scope: Scope): number =>
		evalue("chauffage . installation . systemes", scope).reduce(
			(acc, item) => acc + evalue("chauffage . systeme . caux . gen", item),
			0,
		),
});

const rdim = defineRule({
	titre: "Ratio de dimensionnement",
	source: { texte: "3CL-DPE 2021", sections: ["§9.10"] },
	formule: ({ evalue }: Context, { surface }: Scope): number =>
		surface / evalue("chauffage . surface thermique"),
});

const fch = defineRule({
	titre: "Facteur de couverture solaire",
	source: { texte: "3CL-DPE 2021", sections: ["§9.2"] },
	formule: (
		{ evalue, situation }: Context,
		{ solaire_thermique }: Scope,
	): number => {
		if (!solaire_thermique) return 0;
		if (situation.batiment.type === TypeBatiment.immeuble) return 0;
		if (solaire_thermique.fch) return solaire_thermique.fch;

		switch (evalue("climat . zone climatique")) {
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
	description:
		"Une installation est considérée comme chauffée par effet joule si la majorité des systèmes principaux sont électriques.",
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/46" },
	],
	formule: ({ evalue }: Context, scope: Scope): boolean => {
		const systemes = evalue(
			"chauffage . installation . systemes",
			scope,
		).filter(
			(systeme) => evalue("chauffage . systeme . role", systeme) === Role.base,
		);
		const systemes_electrique = systemes.filter(
			({ generateur }) =>
				isEmetteurElectrique(generateur) ||
				isGenerateurAirChaudElectrique(generateur),
		);
		return systemes_electrique.length > scope.systemes.length / 2;
	},
});

const type = defineRule({
	titre: "Type de chauffage",
	formule: (ctx: Context, { systemes }: Scope): TypeChauffage =>
		systemes.some((item) => isSystemeCentral(item))
			? TypeChauffage.central
			: TypeChauffage.divise,
});

const regulation = defineRule({
	titre: "Régulation pièce par pièce",
	formule: (ctx: Context, scope: Scope): boolean => {
		switch (scope.regulation) {
			case TypeRegulation.avec_detection_presence:
			case TypeRegulation.sans_detection_presence:
				return true;
			default:
				return false;
		}
	},
});

const mixte = defineRule({
	titre: "Installation mixte individuelle / collective",
	formule: (ctx: Context, scope: Scope): boolean => {
		return (
			scope.systemes.some(
				(item) =>
					isSystemeCentral(item) &&
					item.generateur.position.generateur_collectif,
			) &&
			scope.systemes.some(
				(item) =>
					isSystemeCentral(item) &&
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
	formule: ({ evalue }: Context, scope: Scope): ConfigurationChauffage =>
		evalue("chauffage . installation . configuration", {
			...scope,
			collectif: false,
		}),
});

const configuration_collective = defineRule({
	titre: "Configuration collective",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.4.1", "§9.1.4.2"] },
	formule: ({ evalue }: Context, scope: Scope): ConfigurationChauffage =>
		evalue("chauffage . installation . configuration", {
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
	formule: (
		{ evalue }: Context,
		scope: Scope & { collectif: boolean },
	): ConfigurationChauffage => {
		let config = {
			pac_ou_chaudiere_releve_chaudiere_bois: false,
			chaudiere_releve_pac: false,
		};

		switch (evalue("chauffage . installation . type", scope)) {
			case TypeChauffage.divise:
				return config;
			case TypeChauffage.central: {
				const systemes = scope.systemes.filter(
					(item) =>
						isSystemeCentral(item) &&
						item.generateur.position.generateur_collectif === scope.collectif,
				);
				const pac = systemes.filter((item) =>
					isPacGeothermique(item.generateur),
				).length;
				const chaudieres_bois = systemes.filter((item) =>
					isChaudiereBois(item.generateur),
				).length;
				const chaudieres = systemes.filter(
					(item) =>
						isChaudiere(item.generateur) && !isChaudiereBois(item.generateur),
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
	formule: (ctx: Context, scope: Scope): ScopeSysteme[] =>
		scope.systemes.map((item) => ({ ...item, installation: scope })),
});

export default {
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
