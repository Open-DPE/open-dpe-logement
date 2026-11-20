import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import tables from "../../tables/index.js";

import {
	type Totalise,
	type Consommation,
	type ParMois,
	type Performance,
	NonApplicable,
} from "../../types.js";

import {
	createParMois,
	mergePerformances,
	totalise,
} from "../../mecanisms/index.js";

import { Usage, UsageElectricite } from "@open-dpe-logement/schemas/common";
import { TypeChauffage } from "@open-dpe-logement/schemas/chauffage";
import { type Installation } from "@open-dpe-logement/schemas/chauffage/installation";

import {
	TypeEmetteur,
	isRadiateur,
} from "@open-dpe-logement/schemas/chauffage/emetteur";

import {
	type SystemeHydraulique,
	type Emission,
	TypeEmission,
} from "@open-dpe-logement/schemas/chauffage/systeme";

import {
	isPacHybride,
	isReseauUrbain,
} from "@open-dpe-logement/schemas/generateur";

/**
 * `_key` : référence du système et de l'émetteur.
 */
export type Scope = SystemeHydraulique & {
	_key: string;
	installation: Installation;
	emission: Emission;
};

const emission = defineRule({
	titre: "Données calculées de l'émission",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		cef: Performance;
		cep: Performance;
		eges: Performance;
		cch: number;
		cch_1: number;
		cch_2: number | NonApplicable;
		bch: Totalise<ParMois<number>>;
		rdim: number;
		int: number;
		i0: number;
		ich: number;
		ich_1: number;
		ich_2: number | NonApplicable;
		re: number;
		rr: number;
	} => ({
		cef: get("chauffage . emission . cef", scope),
		cep: get("chauffage . emission . cep", scope),
		eges: get("chauffage . emission . eges", scope),
		cch: get("chauffage . emission . cch", scope),
		cch_1: get("chauffage . emission . cch 1", scope),
		cch_2: get("chauffage . emission . cch 2", scope),
		bch: get("chauffage . emission . bch", scope),
		rdim: get("chauffage . emission . rdim", scope),
		int: get("chauffage . emission . int", scope),
		i0: get("chauffage . emission . i0", scope),
		ich: get("chauffage . emission . ich", scope),
		ich_1: get("chauffage . emission . ich 1", scope),
		ich_2: get("chauffage . emission . ich 2", scope),
		re: get("chauffage . emission . re", scope),
		rr: get("chauffage . emission . rr", scope),
	}),
});

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("chauffage . emission . consommations", scope).map((c) =>
				get("cef", c),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("chauffage . emission . consommations", scope).map((c) =>
				get("cep", c),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	evaluate: ({ get }: Context, scope: Scope): Performance =>
		mergePerformances(
			...get("chauffage . emission . consommations", scope).map((c) =>
				get("eges", c),
			),
		),
});

const consommations = defineRule({
	titre: "Liste des consommations",
	export: false,
	evaluate: ({ get }: Context, scope: Scope): Consommation[] => {
		const values: Consommation[] = [
			{
				usage: Usage.chauffage,
				usage_enr: UsageElectricite.chauffage,
				energie: get("generateur . energie", scope.generateur),
				cef: get("chauffage . emission . cch 1", scope),
				identifiant_reseau: isReseauUrbain(scope.generateur)
					? scope.generateur.position.reseau_urbain_id
					: null,
			},
		];

		if (isPacHybride(scope.generateur)) {
			values.push({
				usage: Usage.chauffage,
				usage_enr: UsageElectricite.chauffage,
				energie: scope.generateur.bienergie,
				cef: get("chauffage . emission . cch 2", scope),
			});
		}
		return values;
	},
});

const cch = defineRule({
	titre: "Consommation de chauffage",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.3", "§9.1.4.3", "§9.2"] },
	evaluate: ({ get }: Context, scope: Scope): number =>
		get("chauffage . emission . cch 1", scope) +
		get("chauffage . emission . cch 2", scope),
});

const cch1 = defineRule({
	titre: "Consommation de chauffage - Partie principale",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.3", "§9.1.4.3", "§9.2"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const fut = get("chauffage . fut pac hybride");
		const fch = get("chauffage . systeme . fch", scope);
		const bch = get("chauffage . emission . bch", scope).total;
		const int = get("chauffage . emission . int", scope);
		const ich = get("chauffage . emission . ich 1", scope);
		return isPacHybride(scope.generateur)
			? bch * (1 - fch) * ich * int * fut
			: bch * (1 - fch) * ich * int;
	},
});

const cch2 = defineRule({
	titre: "Consommation de chauffage - Partie chaudière des PAC hybrides",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.3", "§9.1.4.3", "§9.2"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		if (!isPacHybride(scope.generateur)) return 0;
		const bch = get("chauffage . emission . bch", scope).total;
		const fch = get("chauffage . systeme . fch", scope);
		const int = get("chauffage . emission . int", scope);
		const ich = get("chauffage . emission . ich 2", scope);
		const fut = get("chauffage . fut pac hybride");
		return bch * (1 - fch) * ich * int * (1 - fut);
	},
});

const bch = defineRule({
	titre: "Besoins de chauffage",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.3", "§9.1.4.3", "§9.2"] },
	evaluate: ({ get }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const bch = get("chauffage . systeme . bch", scope);
		const rdim = get("chauffage . emission . rdim", scope);
		return totalise(createParMois((m) => bch[m] * rdim));
	},
});

const rdim = defineRule({
	titre: "Ratio de dimensionnement",
	source: {
		texte: "3CL-DPE 2021",
		sections: ["§9.1.3", "§9.1.4.3", "§9.2", "§9.10"],
	},
	evaluate: (ctx: Context, scope: Scope): number =>
		1 / scope.reseau.emissions.length,
});

const int = defineRule({
	titre: "Facteur d'intermittence",
	source: { texte: "3CL-DPE 2021", sections: ["§8"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const gv = get("enveloppe . gv");
		const sh = get("diagnostic . sh");
		const hsp = get("diagnostic . hsp");
		const i0 = get("chauffage . emission . i0", scope);
		const G = gv / (sh * hsp);
		return i0 / (1 + 0.1 * (G - 1));
	},
});

const i0 = defineRule({
	titre: "Coefficient d'intermittence",
	source: { texte: "3CL-DPE 2021", sections: ["§8"] },
	evaluate: ({ get, situation }: Context, scope: Scope): number =>
		tables["chauffage . i0"].get({
			type_batiment: situation.batiment.type,
			type_chauffage: TypeChauffage.central,
			type_emission: get("chauffage . emission . type", scope),
			inertie: get("enveloppe . inertie"),
			chauffage_collectif: scope.generateur.position.generateur_collectif,
			comptage_individuel: scope.installation.comptage_individuel,
			type_regulation: scope.installation.regulation,
			type_programmation: scope.installation.programmation,
		}),
});

const ich = defineRule({
	titre: "Inverse du rendement global",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.3"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const fut = get("chauffage . fut pac hybride");
		const ich1 = get("chauffage . emission . ich 1", scope);
		const ich2 = get("chauffage . emission . ich 2", scope);
		return ich1 * fut + ich2 * (1 - fut);
	},
});

const ich1 = defineRule({
	titre: "Inverse du rendement global - Partie principale",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.3"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const rg = get("chauffage . systeme . rg . 1", scope);
		const rd = get("chauffage . systeme . rd", scope);
		const re = get("chauffage . emission . re", scope);
		const rr = get("chauffage . emission . rr", scope);
		return 1 / (rg * rd * re * rr);
	},
});

const ich2 = defineRule({
	titre: "Inverse du rendement global - Partie secondaire",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.3"] },
	evaluate: ({ get }: Context, scope: Scope): number => {
		const { generateur } = scope;
		if (!isPacHybride(generateur))
			return get("chauffage . emission . ich 1", scope);

		const rg = get("chauffage . systeme . rg . 2", { ...scope, generateur });
		const rd = get("chauffage . systeme . rd", scope);
		const re = get("chauffage . emission . re", scope);
		const rr = get("chauffage . emission . rr", scope);
		return 1 / (rg * rd * re * rr);
	},
});

const re = defineRule({
	titre: "Rendement d'émission",
	source: { texte: "3CL-DPE 2021", sections: ["§12.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/50" },
	],
	evaluate: ({ get }: Context, scope: Scope): number => {
		switch (get("chauffage . emission . type", scope)) {
			case TypeEmission.plancher_chauffant:
				return 1;
			case TypeEmission.plafond_chauffant:
				return 0.98;
			default:
				return 0.95;
		}
	},
});

const rr = defineRule({
	titre: "Rendement de régulation",
	source: { texte: "3CL-DPE 2021", sections: ["§12.3"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/50" },
	],
	evaluate: ({ get }: Context, scope: Scope): number => {
		const { generateur } = scope;
		switch (get("chauffage . emission . type", scope)) {
			case TypeEmission.plancher_chauffant:
			case TypeEmission.plafond_chauffant:
				return generateur.position.generateur_collectif ? 0.9 : 0.95;
			case TypeEmission.air_souffle:
				return 0.96;
			case TypeEmission.radiateur:
				return isRadiateur(scope.emission.emetteur) &&
					scope.emission.emetteur.robinet_thermostatique
					? 0.95
					: 0.9;
		}
	},
});

const type = defineRule({
	titre: "Type d'émission",
	source: { texte: "3CL-DPE 2021", sections: ["§8"] },
	export: false,
	evaluate: (ctx: Context, scope: Scope): TypeEmission => {
		switch (scope.emission.emetteur.type) {
			case TypeEmetteur.plancher_chauffant:
				return TypeEmission.plancher_chauffant;
			case TypeEmetteur.plafond_chauffant:
				return TypeEmission.plafond_chauffant;
			case TypeEmetteur.radiateur_monotube:
			case TypeEmetteur.radiateur_bitube:
			case TypeEmetteur.radiateur:
			case TypeEmetteur.autres:
				return TypeEmission.radiateur;
		}
	},
});

export default {
	"chauffage . emission": emission,
	"chauffage . emission . cef": cef,
	"chauffage . emission . cep": cep,
	"chauffage . emission . eges": eges,
	"chauffage . emission . consommations": consommations,
	"chauffage . emission . cch": cch,
	"chauffage . emission . cch 1": cch1,
	"chauffage . emission . cch 2": cch2,
	"chauffage . emission . bch": bch,
	"chauffage . emission . rdim": rdim,
	"chauffage . emission . int": int,
	"chauffage . emission . i0": i0,
	"chauffage . emission . ich": ich,
	"chauffage . emission . ich 1": ich1,
	"chauffage . emission . ich 2": ich2,
	"chauffage . emission . re": re,
	"chauffage . emission . rr": rr,
	"chauffage . emission . type": type,
};
