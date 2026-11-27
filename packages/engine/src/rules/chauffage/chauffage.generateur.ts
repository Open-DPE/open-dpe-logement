import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import tables from "../../tables/index.js";

import { ZoneClimatique } from "@open-dpe-logement/schemas/common";
import { TemperatureDistribution } from "@open-dpe-logement/schemas/chauffage/emetteur";
import { isSystemeHydraulique } from "@open-dpe-logement/schemas/chauffage/systeme";
import {
	type GenerateurChauffage,
	type GenerateurInconnu,
	type ChaudiereCombustion,
	type ChaudiereGaz,
	type ChaudiereFioul,
	type ChaudiereCharbon,
	type ChaudiereBois,
	type PoeleBouilleur,
	type GenerateurAirChaudCombustion,
	type PacHybride,
	type PacHybrideGaz,
	type PacHybrideFioul,
	type PacHybrideBois,
	type PacGeothermique,
	type PacAerothermique,
	isGenerateurInconnu,
	isChaudiereCombustion,
	isPacHybride,
	isChaudiereGaz,
	isChaudiereFioul,
	isChaudiereBois,
	isChaudiereCharbon,
	isPoeleBouilleur,
	isGenerateurAirChaudCombustion,
	isPacGeothermique,
	isPacAerothermique,
	isPacHybrideGaz,
	isPacHybrideFioul,
	isPacHybrideBois,
	TypeGenerateur,
	ModeCombustion,
} from "@open-dpe-logement/schemas/generateur";

type Scope<T extends GenerateurChauffage = GenerateurChauffage> = T;

const pch = defineRule({
	titre: "Puissance de chauffage",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2.4"] },
	formule: ({ evalue, situation }: Context, scope: Scope): number =>
		situation.chauffage.installations
			.flatMap((installation) =>
				installation.systemes.map((systeme) => ({ ...systeme, installation })),
			)
			.filter((item) => item.generateur.reference === scope.reference)
			.reduce(
				(acc, item) => acc + evalue("chauffage . systeme . pch", item),
				0,
			),
});

const tfonc30 = defineRule({
	titre: "Température de fonctionnement à 30% de charge",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1"] },

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<
		| ChaudiereGaz
		| ChaudiereFioul
		| PacHybrideGaz
		| PacHybrideFioul
		| GenerateurInconnu
	> =>
		isChaudiereGaz(scope) ||
		isChaudiereFioul(scope) ||
		isPacHybrideGaz(scope) ||
		isPacHybrideFioul(scope) ||
		isGenerateurInconnu(scope),

	formule: (
		{ evalue, situation }: Context,
		scope: Scope<
			| ChaudiereGaz
			| ChaudiereFioul
			| PacHybrideGaz
			| PacHybrideFioul
			| GenerateurInconnu
		>,
	): number => {
		if (!isGenerateurInconnu(scope) && scope.signaletique.tfonc30)
			return scope.signaletique.tfonc30;

		const annee_installation = evalue("generateur . annee installation", scope);
		return Math.max(
			...situation.chauffage.installations
				.flatMap(({ systemes }) => systemes)
				.filter((item) => item.generateur.reference === scope.reference)
				.filter((item) => isSystemeHydraulique(item))
				.flatMap(({ reseau }) =>
					reseau.emissions.map(({ emetteur }) => {
						return tables["generateur . tfonc30"].get({
							mode_combustion: evalue("generateur . mode combustion", scope),
							annee_installation_generateur: annee_installation,
							annee_installation_emetteur: evalue(
								"chauffage . emetteur . annee installation",
								emetteur,
							),
							temperature_distribution: evalue(
								"chauffage . emetteur . temperature distribution",
								emetteur,
							),
						});
					}),
				),
		);
	},
});

const tfonc100 = defineRule({
	titre: "Température de fonctionnement à 100% de charge",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.5"] },

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<
		| ChaudiereGaz
		| ChaudiereFioul
		| PacHybrideGaz
		| PacHybrideFioul
		| GenerateurInconnu
	> =>
		isChaudiereGaz(scope) ||
		isChaudiereFioul(scope) ||
		isPacHybrideGaz(scope) ||
		isPacHybrideFioul(scope) ||
		isGenerateurInconnu(scope),

	formule: (
		{ evalue, situation }: Context,
		scope: Scope<
			| ChaudiereGaz
			| ChaudiereFioul
			| PacHybrideGaz
			| PacHybrideFioul
			| GenerateurInconnu
		>,
	): number => {
		if (!isGenerateurInconnu(scope) && scope.signaletique.tfonc100)
			return scope.signaletique.tfonc100;

		return Math.max(
			...situation.chauffage.installations
				.flatMap(({ systemes }) => systemes)
				.filter((item) => item.generateur.reference === scope.reference)
				.filter((item) => isSystemeHydraulique(item))
				.flatMap(({ reseau }) =>
					reseau.emissions.map(({ emetteur }) => {
						const temperature_distribution = evalue(
							"chauffage . emetteur . temperature distribution",
							emetteur,
						);
						const annee_installation = evalue(
							"chauffage . emetteur . annee installation",
							emetteur,
						);
						switch (temperature_distribution) {
							case TemperatureDistribution.haute:
								return annee_installation < 1981 ? 80 : 70;
							case TemperatureDistribution.moyenne: {
								if (annee_installation < 1981) return 80;
								else if (annee_installation <= 2000) return 70;
								else return 60;
							}
							case TemperatureDistribution.basse:
								return annee_installation < 1981 ? 60 : 35;
						}
					}),
				),
		);
	},
});

const scop = defineRule({
	titre: "Coefficient de performance énergétique saisonnier",
	source: { texte: "3CL-DPE 2021", sections: ["§12.4.2"] },

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<PacGeothermique | PacAerothermique> =>
		isPacGeothermique(scope) || isPacAerothermique(scope),

	formule: (
		{ evalue, situation }: Context,
		scope: Scope<PacGeothermique | PacAerothermique>,
	): number => {
		if (scope.signaletique.scop) return scope.signaletique.scop;
		const zone_climatique = evalue("climat . zone climatique");
		const annee_installation = evalue("generateur . annee installation", scope);
		switch (scope.type) {
			case TypeGenerateur.pac_air_air: {
				switch (zone_climatique) {
					case ZoneClimatique.H1a:
					case ZoneClimatique.H1b:
					case ZoneClimatique.H1c:
					case ZoneClimatique.H2a:
					case ZoneClimatique.H2b:
					case ZoneClimatique.H2c:
					case ZoneClimatique.H2d:
						if (annee_installation < 2008) return 2.2;
						if (annee_installation <= 2014) return 2.3;
						return 3;
					case ZoneClimatique.H3:
						if (annee_installation < 2008) return 2.4;
						if (annee_installation <= 2014) return 2.6;
						return 3.3;
				}
			}
			default:
				return Math.min(
					...situation.chauffage.installations
						.flatMap(({ systemes }) => systemes)
						.filter((item) => item.generateur.reference === scope.reference)
						.filter((item) => isSystemeHydraulique(item))
						.flatMap(({ reseau }) =>
							reseau.emissions.map(({ emetteur }) => {
								return tables["generateur . scop"].get({
									type_pac: scope.type,
									type_emetteur: emetteur.type,
									zone_climatique,
									annee_installation,
								});
							}),
						),
				);
		}
	},
});

const qp30 = defineRule({
	titre: "Pertes à 30% de la puissance nominale",
	unite: "kW PCS",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1"] },

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<
		| PacHybrideGaz
		| PacHybrideFioul
		| ChaudiereGaz
		| ChaudiereFioul
		| GenerateurInconnu
	> =>
		isPacHybrideGaz(scope) ||
		isPacHybrideFioul(scope) ||
		isChaudiereGaz(scope) ||
		isChaudiereFioul(scope) ||
		isGenerateurInconnu(scope),

	formule: (
		{ evalue }: Context,
		scope: Scope<
			| PacHybrideGaz
			| PacHybrideFioul
			| ChaudiereGaz
			| ChaudiereFioul
			| GenerateurInconnu
		>,
	): number => {
		const energie = isPacHybride(scope)
			? scope.bienergie
			: evalue("generateur . energie", scope);

		const kpcs = evalue("kpcs")[energie];
		const mode_combustion = evalue("generateur . mode combustion", scope);
		const regulation = evalue("generateur . regulation", scope);
		const pn = evalue("generateur . pn", scope);
		const rpint = (evalue("generateur . rpint", scope) * 100) / kpcs;
		const tfonc = regulation
			? evalue("chauffage . generateur . tfonc30", scope)
			: evalue("chauffage . generateur . tfonc100", scope);

		switch (mode_combustion) {
			case ModeCombustion.standard:
			case null:
				return (
					0.3 *
					pn *
					((100 - (rpint + 0.1 * (50 - tfonc))) / (rpint + 0.1 * (50 - tfonc)))
				);
			case ModeCombustion.basse_temperature:
				return (
					0.3 *
					pn *
					((100 - (rpint + 0.1 * (40 - tfonc))) / (rpint + 0.1 * (40 - tfonc)))
				);
			case ModeCombustion.condensation:
				return (
					0.3 *
					pn *
					((100 - (rpint + 0.2 * (33 - tfonc))) / (rpint + 0.2 * (33 - tfonc)))
				);
		}
	},
});

const qp50 = defineRule({
	titre: "Pertes à 50% de la puissance nominale",
	unite: "kW PCS",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1", "§13.2.2"] },

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<
		| PacHybrideBois
		| ChaudiereBois
		| ChaudiereCharbon
		| PoeleBouilleur
		| GenerateurAirChaudCombustion
	> =>
		isPacHybrideBois(scope) ||
		isChaudiereBois(scope) ||
		isChaudiereCharbon(scope) ||
		isPoeleBouilleur(scope) ||
		isGenerateurAirChaudCombustion(scope),

	formule: (
		{ evalue }: Context,
		scope: Scope<
			| PacHybrideBois
			| ChaudiereBois
			| ChaudiereCharbon
			| PoeleBouilleur
			| GenerateurAirChaudCombustion
		>,
	): number => {
		const energie = isPacHybride(scope)
			? scope.bienergie
			: evalue("generateur . energie", scope);
		const kpcs = evalue("kpcs")[energie];
		const pn = evalue("generateur . pn", scope);
		const rpint = (evalue("generateur . rpint", scope) * 100) / kpcs;
		return 0.5 * pn * ((100 - rpint) / rpint);
	},
});

const qp100 = defineRule({
	titre: "Pertes à 100% de la puissance nominale",
	unite: "kW PCS",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1", "§13.2.2"] },

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<
		| PacHybride
		| ChaudiereCombustion
		| PoeleBouilleur
		| GenerateurInconnu
		| GenerateurAirChaudCombustion
	> =>
		isPacHybride(scope) ||
		isChaudiereCombustion(scope) ||
		isPoeleBouilleur(scope) ||
		isGenerateurInconnu(scope) ||
		isGenerateurAirChaudCombustion(scope),

	formule: (
		{ evalue }: Context,
		scope: Scope<
			| PacHybride
			| ChaudiereCombustion
			| PoeleBouilleur
			| GenerateurInconnu
			| GenerateurAirChaudCombustion
		>,
	): number => {
		const energie = isPacHybride(scope)
			? scope.bienergie
			: evalue("generateur . energie", scope);
		const kpcs = evalue("kpcs")[energie];
		const pn = evalue("generateur . pn", scope);
		const rpn = (evalue("generateur . rpn", scope) * 100) / kpcs;

		switch (true) {
			case isChaudiereBois(scope):
			case isPacHybrideBois(scope):
			case isPoeleBouilleur(scope):
			case isChaudiereCharbon(scope):
			case isGenerateurAirChaudCombustion(scope):
				return pn * ((100 - rpn) / rpn);

			default: {
				const tfonc100 = evalue("chauffage . generateur . tfonc100", scope);
				return (
					pn *
					((100 - (rpn + 0.1 * (70 - tfonc100))) /
						(rpn + 0.1 * (70 - tfonc100)))
				);
			}
		}
	},
});

export default {
	"chauffage . generateur . tfonc30": tfonc30,
	"chauffage . generateur . tfonc100": tfonc100,
	"chauffage . generateur . scop": scop,
	"chauffage . generateur . pch": pch,
	"chauffage . generateur . qp30": qp30,
	"chauffage . generateur . qp50": qp50,
	"chauffage . generateur . qp100": qp100,
};
