import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { ValeurForfaitaireError } from "../../errors.js";
import tables from "../../tables/index.js";
import type { Consommation, Performance } from "../../types.js";
import type { Scope as ScopeEmission } from "./chauffage.emission.js";

import {
	moyenne,
	mergePerformances,
	totalise,
	createParMois,
} from "../../mecanisms/index.js";

import {
	Energie,
	Usage,
	UsageElectricite,
} from "@open-dpe-logement/schemas/common";

import {
	type Systeme,
	type SystemeAeraulique,
	type SystemeHydraulique,
	type SystemeDivise,
	TypeEmission,
	Role,
	isSystemeAeraulique,
	isSystemeHydraulique,
	isSystemeDivise,
} from "@open-dpe-logement/schemas/chauffage/systeme";

import { TypeChauffage } from "@open-dpe-logement/schemas/chauffage";
import {
	TemperatureDistribution,
	isRadiateur,
} from "@open-dpe-logement/schemas/chauffage/emetteur";
import {
	type Installation,
	TypeRegulation,
	TypeProgrammation,
} from "@open-dpe-logement/schemas/chauffage/installation";

import {
	type GenerateurChauffage,
	TypeGenerateur,
	isChaudiereElectrique,
	isEmetteurElectrique,
	isGenerateurAirChaudElectrique,
	isPac,
	isPacHybride,
	isReseauUrbain,
	isPoeleOuInsert,
	isChaudiereCombustion,
	isGenerateurAirChaudCombustion,
	isRadiateurGaz,
	isPoeleBouilleur,
	isGenerateurInconnu,
} from "@open-dpe-logement/schemas/generateur";

/**
 * Système et son installation. Le générateur se restreint par les génériques
 * de `@open-dpe-logement/schemas` (ex. `Scope<SystemeHydraulique<Chaudiere>>`),
 * qui refusent un générateur incompatible avec le réseau.
 */
export type Scope<T extends Systeme = Systeme> = T & {
	installation: Installation;
};

/**
 * Restreint le générateur d'un scope à l'aide d'une garde de
 * `@open-dpe-logement/schemas` : la garde sur `scope.generateur` seule ne
 * restreint pas le type de `scope`.
 */
const has = <
	S extends { generateur: GenerateurChauffage },
	G extends GenerateurChauffage,
>(
	scope: S,
	is: (generateur: GenerateurChauffage) => generateur is G,
): scope is S & { generateur: G } => is(scope.generateur);

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		isSystemeHydraulique(scope)
			? mergePerformances(
					...evalue("chauffage . systeme . consommations", scope).map((c) =>
						evalue("cef", c),
					),
					...evalue("chauffage . systeme . emissions", scope).map((item) =>
						evalue("chauffage . emission . cef", item),
					),
				)
			: mergePerformances(
					...evalue("chauffage . systeme . consommations", scope).map((c) =>
						evalue("cef", c),
					),
				),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		isSystemeHydraulique(scope)
			? mergePerformances(
					...evalue("chauffage . systeme . consommations", scope).map((c) =>
						evalue("cep", c),
					),
					...evalue("chauffage . systeme . emissions", scope).map((item) =>
						evalue("chauffage . emission . cep", item),
					),
				)
			: mergePerformances(
					...evalue("chauffage . systeme . consommations", scope).map((c) =>
						evalue("cep", c),
					),
				),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		isSystemeHydraulique(scope)
			? mergePerformances(
					...evalue("chauffage . systeme . consommations", scope).map((c) =>
						evalue("eges", c),
					),
					...evalue("chauffage . systeme . emissions", scope).map((item) =>
						evalue("chauffage . emission . eges", item),
					),
				)
			: mergePerformances(
					...evalue("chauffage . systeme . consommations", scope).map((c) =>
						evalue("eges", c),
					),
				),
});

const consommations = defineRule({
	titre: "Liste des consommations",
	export: false,
	formule: ({ evalue }: Context, scope: Scope): Consommation[] => {
		const values: Consommation[] = [
			{
				usage: Usage.auxiliaires,
				usage_enr: UsageElectricite.chauffage,
				energie: Energie.electricite,
				cef: evalue("chauffage . systeme . caux . gen", scope),
			},
			{
				usage: Usage.auxiliaires,
				usage_enr: UsageElectricite.auxiliaires_distribution,
				energie: Energie.electricite,
				cef: evalue("chauffage . systeme . caux . dist", scope),
			},
		];

		if (!isSystemeHydraulique(scope)) {
			values.push({
				usage: Usage.chauffage,
				usage_enr: UsageElectricite.chauffage,
				energie: evalue("generateur . energie", scope.generateur),
				cef: evalue("chauffage . systeme . cch", scope),
				identifiant_reseau: isReseauUrbain(scope.generateur)
					? scope.generateur.position.reseau_urbain_id
					: null,
			});
		}
		return values;
	},
});

const cch = defineRule({
	titre: "Consommation de chauffage",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§9"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (isSystemeHydraulique(scope))
			return evalue("chauffage . systeme . emissions", scope)
				.map((item) => evalue("chauffage . emission . cch", item))
				.reduce((acc, cch) => acc + cch, 0);

		const bch = evalue("chauffage . systeme . bch", scope).total;
		const fch = evalue("chauffage . systeme . fch", scope);
		const int = evalue("chauffage . systeme . int", scope);
		const ich = evalue("chauffage . systeme . ich", scope);
		return bch * (1 - fch) * ich * int;
	},
});

const cch_elec = defineRule({
	titre: "Consommation électrique de chauffage",
	unite: "kWh/an",
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (isSystemeHydraulique(scope) && isPacHybride(scope.generateur))
			return evalue("chauffage . systeme . emissions", scope)
				.map((item) => evalue("chauffage . emission . cch 1", item))
				.reduce((acc, cch) => acc + cch, 0);

		return scope.generateur.energie === Energie.electricite
			? evalue("chauffage . systeme . cch", scope)
			: 0;
	},
});

const caux = defineRule({
	titre: "Consommation des auxiliaires",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1", "§15.2.3"] },
	formule: ({ evalue }: Context, scope: Scope): number =>
		evalue("chauffage . systeme . caux . gen", scope) +
		evalue("chauffage . systeme . caux . dist", scope),
});

const caux_dist = defineRule({
	titre: "Consommation des auxiliaires de distribution",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const pcircem = evalue("chauffage . systeme . pcircem", scope);
		const nref = evalue("chauffage . nref");
		// Générateur collectif : Pcircem est calculée à l'échelle de l'immeuble,
		// la consommation est proratisée au logement
		const rp = scope.generateur.position.generateur_collectif
			? evalue("diagnostic . rp")
			: 1;
		return (
			totalise(createParMois((m) => (nref[m] * pcircem) / 1000)).total * rp
		);
	},
});

const caux_gen = defineRule({
	titre: "Consommation des auxiliaires de génération",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1.1"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const bch = evalue("chauffage . systeme . bch", scope).total;
		const paux = evalue("generateur . paux", scope.generateur);
		const pn = evalue("generateur . pn", scope.generateur);
		return ((paux / 1000) * bch) / pn;
	},
});

const fch = defineRule({
	titre: "Facteur de couverture solaire",
	source: { texte: "3CL-DPE 2021", sections: ["§9.2"] },
	formule: ({ evalue }: Context, scope: Scope): number =>
		isSystemeHydraulique(scope)
			? evalue("chauffage . installation . fch", scope.installation)
			: 0,
});

const int = defineRule({
	titre: "Facteur d'intermittence",
	source: { texte: "3CL-DPE 2021", sections: ["§9.10"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (isSystemeHydraulique(scope))
			return moyenne(
				...evalue("chauffage . systeme . emissions", scope).map((item) =>
					evalue("chauffage . emission . int", item),
				),
			);

		const gv = evalue("enveloppe . gv");
		const sh = evalue("diagnostic . sh");
		const hsp = evalue("diagnostic . hsp");
		const i0 = evalue("chauffage . systeme . i0", scope);
		const G = gv / (sh * hsp);
		return i0 / (1 + 0.1 * (G - 1));
	},
});

const i0 = defineRule({
	titre: "Coefficient d'intermittence",
	source: { texte: "3CL-DPE 2021", sections: ["§9.10"] },
	formule: ({ evalue, situation }: Context, scope: Scope): number => {
		if (isSystemeHydraulique(scope))
			return moyenne(
				...evalue("chauffage . systeme . emissions", scope).map((item) =>
					evalue("chauffage . emission . i0", item),
				),
			);

		const table = tables["chauffage . i0"];
		const query = {
			...evalue("chauffage . systeme . intermittence", scope),
			type_batiment: situation.batiment.type,
			type_chauffage: scope.reseau
				? TypeChauffage.central
				: TypeChauffage.divise,
			type_emission: evalue("chauffage . systeme . type emission", scope),
			inertie: evalue("enveloppe . inertie"),
			chauffage_collectif: scope.generateur.position.generateur_collectif,
			comptage_individuel: scope.installation.comptage_individuel,
			regulation_zonale: evalue(
				"chauffage . systeme . regulation zonale",
				scope,
			),
		};

		switch (scope.generateur.type) {
			case TypeGenerateur.convecteur_bi_jonction: {
				const i0_1 = table.get({ ...query, chauffage_collectif: true });
				const i0_2 = table.get({ ...query, chauffage_collectif: false });
				return i0_1 * 0.6 + i0_2 * 0.4;
			}
			default:
				return table.get(query);
		}
	},
});

const ich = defineRule({
	titre: "Inverse du rendement global",
	source: { texte: "3CL-DPE 2021", sections: ["§9.10"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (isSystemeHydraulique(scope))
			return moyenne(
				...evalue("chauffage . systeme . emissions", scope).map((item) =>
					evalue("chauffage . emission . ich", item),
				),
			);

		const rd = evalue("chauffage . systeme . rd", scope);
		const re = evalue("chauffage . systeme . re", scope);
		const rr = evalue("chauffage . systeme . rr", scope);
		const rg = evalue("chauffage . systeme . rg", scope);
		return 1 / (rd * re * rr * rg);
	},
});

const re = defineRule({
	titre: "Rendement d'émission",
	source: { texte: "3CL-DPE 2021", sections: ["§9.10"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/67" },
	],
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (isSystemeHydraulique(scope))
			return moyenne(
				...evalue("chauffage . systeme . emissions", scope).map((item) =>
					evalue("chauffage . emission . re", item),
				),
			);

		switch (scope.generateur.type) {
			case TypeGenerateur.panneau_rayonnant_electrique:
			case TypeGenerateur.radiateur_electrique:
				return scope.generateur.signaletique.label ? 0.97 : 0.95;
			default:
				return 0.95;
		}
	},
});

const rr = defineRule({
	titre: "Rendement de régulation",
	source: { texte: "3CL-DPE 2021", sections: ["§9.10"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/50" },
	],
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (isSystemeHydraulique(scope))
			return moyenne(
				...evalue("chauffage . systeme . emissions", scope).map((item) =>
					evalue("chauffage . emission . rr", item),
				),
			);

		switch (scope.generateur.type) {
			case TypeGenerateur.convecteur_electrique:
			case TypeGenerateur.panneau_rayonnant_electrique:
			case TypeGenerateur.radiateur_electrique:
				return scope.generateur.signaletique.label ? 0.99 : 0.96;
			case TypeGenerateur.plancher_rayonnant_electrique:
			case TypeGenerateur.plafond_rayonnant_electrique:
				return evalue(
					"chauffage . installation . regulation",
					scope.installation,
				)
					? 0.98
					: 0.96;
			case TypeGenerateur.radiateur_electrique_accumulation:
				return 0.95;
			case TypeGenerateur.convecteur_bi_jonction:
				return 0.9;
			case TypeGenerateur.cuisiniere:
			case TypeGenerateur.foyer_ferme:
			case TypeGenerateur.insert:
			case TypeGenerateur.poele:
				return 0.8;
			case TypeGenerateur.radiateur_gaz:
			case TypeGenerateur.generateur_air_chaud:
			case TypeGenerateur.pac_air_air:
			case TypeGenerateur.reseau_urbain:
				return 0.96;
		}
	},
});

const rd = defineRule({
	titre: "Rendement de distribution",
	source: { texte: "3CL-DPE 2021", sections: ["§12.2"] },
	formule: (ctx: Context, scope: Scope): number => {
		if (scope.reseau?.fluide_frigorigene) return 1;

		if (isSystemeAeraulique(scope)) {
			return scope.reseau.isolation ? 0.85 : 0.8;
		}
		if (isSystemeHydraulique(scope)) {
			switch (scope.reseau.temperature_distribution) {
				case TemperatureDistribution.moyenne:
				case TemperatureDistribution.basse:
					return scope.generateur.position.generateur_collectif
						? scope.reseau.isolation
							? 0.9
							: 0.87
						: scope.reseau.isolation
							? 0.95
							: 0.91;
				default:
					return scope.generateur.position.generateur_collectif
						? scope.reseau.isolation
							? 0.87
							: 0.85
						: scope.reseau.isolation
							? 0.92
							: 0.88;
			}
		}
		// Système divisé
		return 1;
	},
});

const rg = defineRule({
	titre: "Rendement de génération",
	source: { texte: "3CL-DPE 2021", sections: ["§12.4", "§13"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const fut = evalue("chauffage . fut pac hybride");
		const rg1 = evalue("chauffage . systeme . rg . 1", scope);
		const rg2 = evalue("chauffage . systeme . rg . 2", scope);
		return isSystemeHydraulique(scope) && has(scope, isPacHybride)
			? rg1 * fut + rg2 * (1 - fut)
			: rg1;
	},
});

const rg1 = defineRule({
	titre: "Rendement de génération - Partie principale",
	source: { texte: "3CL-DPE 2021", sections: ["§12.4", "§13"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const { generateur } = scope;
		const annee_installation = evalue(
			"generateur . annee installation",
			generateur,
		);

		switch (true) {
			case generateur.position.generateur_multi_batiment:
			case isChaudiereElectrique(generateur):
			case isReseauUrbain(generateur):
				return 0.97;

			case isEmetteurElectrique(generateur):
			case isGenerateurAirChaudElectrique(generateur):
				return 1;

			case isPac(generateur):
				return evalue("chauffage . generateur . scop", generateur);

			case isPoeleOuInsert(generateur): {
				if (generateur.type === TypeGenerateur.poele) {
					switch (generateur.energie) {
						case Energie.bois_granule:
						case Energie.bois_plaquette: {
							if (annee_installation < 2012 || !generateur.signaletique.label)
								return 0.8;
							else if (annee_installation <= 2019) return 0.85;
							else return 0.87;
						}
						case Energie.gaz_naturel:
						case Energie.gpl:
						case Energie.charbon:
						case Energie.fioul:
							return 0.72;
					}
				}
				if (annee_installation < 1990) return 0.5;
				if (annee_installation <= 2004) return 0.6;
				if (!generateur.signaletique.label) return 0.65;
				if (annee_installation <= 2006) return 0.65;
				if (annee_installation <= 2017) return 0.7;
				return 0.75;
			}

			case has(scope, isChaudiereCombustion):
			case has(scope, isGenerateurAirChaudCombustion):
			case has(scope, isRadiateurGaz):
			case has(scope, isPoeleBouilleur):
			case has(scope, isGenerateurInconnu):
				return evalue("chauffage . systeme . combustion . rg", scope);

			default:
				throw new ValeurForfaitaireError(scope);
		}
	},
});

const rg2 = defineRule({
	titre: "Rendement de génération - Partie secondaire",
	source: { texte: "3CL-DPE 2021", sections: ["§12.4", "§13"] },
	formule: ({ evalue }: Context, scope: Scope): number =>
		isSystemeHydraulique(scope) && has(scope, isPacHybride)
			? evalue("chauffage . systeme . combustion . rg", scope)
			: evalue("chauffage . systeme . rg . 1", scope),
});

const pcircem = defineRule({
	titre: "Puissance du circulateur",
	unite: "W",
	source: { texte: "3CL-DPE 2021", sections: ["§15.2.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/49" },
	],
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (!isSystemeHydraulique(scope)) return 0;
		if (
			!scope.generateur.position.generateur_collectif &&
			false === scope.reseau.circulateur_externe
		)
			return 0;

		const gv = evalue("enveloppe . gv");
		const tbase = evalue("climat . tbase");
		const rp = scope.generateur.position.generateur_collectif
			? evalue("diagnostic . rp")
			: 1;
		const rdim =
			evalue("chauffage . installation . rdim", scope.installation) *
			evalue("chauffage . systeme . rdim", scope);

		const pnc = 10 ** -3 * (gv / rp) * (20 - tbase) * rdim;

		// Générateur collectif : surface desservie ramenée à l'échelle de l'immeuble,
		// cohérente avec Pnc
		const sh = scope.installation.surface / rp;
		const { niveaux_desservis, emissions } = scope.reseau;

		const fcot = Math.max(
			...emissions.map(({ emetteur }) =>
				evalue("chauffage . emetteur . fcot", emetteur),
			),
		);
		const dtheta_dim = Math.max(
			...emissions.map(({ emetteur }) =>
				evalue("chauffage . emetteur . dtheta dim", emetteur),
			),
		);
		const delta_pem = Math.max(
			...emissions.map(({ emetteur }) =>
				evalue("chauffage . emetteur . delta pem", emetteur),
			),
		);

		const lem =
			5 * fcot * (niveaux_desservis + (sh / niveaux_desservis) ** 0.5);
		const delta_pmnnom = 0.15 * lem + delta_pem;
		const qvemnom = pnc / (1.163 * dtheta_dim);
		return Math.max(
			30,
			6.44 *
				(delta_pmnnom * (qvemnom / Math.max(1, sh / 400))) ** 0.676 *
				Math.max(1, sh / 400),
		);
	},
});

const type_emission = defineRule({
	titre: "Type d'émission",
	source: { texte: "3CL-DPE 2021", sections: ["§8"] },
	export: false,
	formule: (
		ctx: Context,
		scope: Scope<SystemeAeraulique | SystemeDivise>,
	): TypeEmission => {
		switch (scope.generateur.type) {
			case TypeGenerateur.generateur_air_chaud:
			case TypeGenerateur.pac_air_air:
				return TypeEmission.air_souffle;
			default: {
				return isSystemeAeraulique(scope)
					? TypeEmission.air_souffle
					: TypeEmission.radiateur;
			}
		}
	},
});

const intermittence = defineRule({
	titre: "Equipements d'intermittence",
	source: { texte: "3CL-DPE 2021", sections: ["§8"] },
	formule: (
		{ evalue }: Context,
		scope: Scope,
	): {
		type_regulation: TypeRegulation;
		type_programmation: TypeProgrammation;
	} => {
		const role = evalue("chauffage . systeme . role", scope);
		const roles = evalue(
			"chauffage . installation . systemes",
			scope.installation,
		)
			.filter(
				({ generateur }) =>
					generateur.position.generateur_collectif ===
					scope.generateur.position.generateur_collectif,
			)
			.map((systeme) => evalue("chauffage . systeme . role", systeme));

		return roles.includes(Role.appoint) && role !== Role.appoint
			? {
					type_regulation: TypeRegulation.absent,
					type_programmation: TypeProgrammation.absent,
				}
			: {
					type_regulation: scope.installation.regulation,
					type_programmation: scope.installation.programmation,
				};
	},
});

const regulation_zonale = defineRule({
	titre: "Présence d'une régulation zonale",
	source: { texte: "3CL-DPE 2021", sections: ["§8"] },
	export: false,
	formule: (ctx: Context, scope: Scope): boolean => {
		if (isSystemeDivise(scope)) return true;

		if (isSystemeAeraulique(scope))
			return scope.installation.regulation !== TypeRegulation.absent;

		if (scope.installation.regulation === TypeRegulation.absent) {
			const emetteurs = scope.reseau.emissions
				.map(({ emetteur }) => emetteur)
				.filter((emetteur) => isRadiateur(emetteur));
			const emetteursAvecRobinetThermostatique = emetteurs.filter(
				({ robinet_thermostatique }) => robinet_thermostatique,
			);

			return emetteursAvecRobinetThermostatique.length > emetteurs.length / 2;
		}
		return true;
	},
});

const emissions = defineRule({
	titre: "Liste des émissions",
	prive: true,
	formule: (ctx: Context, scope: Scope<SystemeHydraulique>): ScopeEmission[] =>
		scope.reseau.emissions.map((item) => ({
			...scope,
			_key: `${scope.reference}.${item.reference_emetteur}`,
			emission: item,
		})),
});

export default {
	"chauffage . systeme . cef": cef,
	"chauffage . systeme . cep": cep,
	"chauffage . systeme . eges": eges,
	"chauffage . systeme . consommations": consommations,
	"chauffage . systeme . cch": cch,
	"chauffage . systeme . cch . elec": cch_elec,
	"chauffage . systeme . caux": caux,
	"chauffage . systeme . caux . gen": caux_gen,
	"chauffage . systeme . caux . dist": caux_dist,
	"chauffage . systeme . fch": fch,
	"chauffage . systeme . int": int,
	"chauffage . systeme . i0": i0,
	"chauffage . systeme . ich": ich,
	"chauffage . systeme . rd": rd,
	"chauffage . systeme . rg": rg,
	"chauffage . systeme . rg . 1": rg1,
	"chauffage . systeme . rg . 2": rg2,
	"chauffage . systeme . re": re,
	"chauffage . systeme . rr": rr,
	"chauffage . systeme . pcircem": pcircem,
	"chauffage . systeme . type emission": type_emission,
	"chauffage . systeme . intermittence": intermittence,
	"chauffage . systeme . regulation zonale": regulation_zonale,
	"chauffage . systeme . emissions": emissions,
};
