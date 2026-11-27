import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import tables from "../../tables/index.js";

import type {
	Totalise,
	Consommation,
	ParMois,
	Performance,
} from "../../types.js";

import {
	createParMois,
	mergePerformances,
	totalise,
} from "../../mecanisms/index.js";

import { Usage, UsageElectricite } from "@open-dpe-logement/schemas/common";
import { TypeChauffage } from "@open-dpe-logement/schemas/chauffage";

import {
	type Installation,
	TypeRegulation,
	TypeProgrammation,
} from "@open-dpe-logement/schemas/chauffage/installation";

import {
	TypeEmetteur,
	isRadiateur,
} from "@open-dpe-logement/schemas/chauffage/emetteur";

import {
	type SystemeHydraulique,
	type Emission,
	TypeEmission,
	Role,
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

const cef = defineRule({
	titre: "Consommations d'énergie finale",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("chauffage . emission . consommations", scope).map((c) =>
				evalue("cef", c),
			),
		),
});

const cep = defineRule({
	titre: "Consommations d'énergie primaire",
	unite: "kWh/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("chauffage . emission . consommations", scope).map((c) =>
				evalue("cep", c),
			),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2e/an",
	source: { texte: "Arrêté du 31 mars 2021", sections: ["Article 4"] },
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("chauffage . emission . consommations", scope).map((c) =>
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
				usage: Usage.chauffage,
				usage_enr: UsageElectricite.chauffage,
				energie: evalue("generateur . energie", scope.generateur),
				cef: evalue("chauffage . emission . cch 1", scope),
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
				cef: evalue("chauffage . emission . cch 2", scope),
			});
		}
		return values;
	},
});

const cch = defineRule({
	titre: "Consommation de chauffage",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.3", "§9.1.4.3", "§9.2"] },
	formule: ({ evalue }: Context, scope: Scope): number =>
		evalue("chauffage . emission . cch 1", scope) +
		evalue("chauffage . emission . cch 2", scope),
});

const cch1 = defineRule({
	titre: "Consommation de chauffage - Partie principale",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.3", "§9.1.4.3", "§9.2"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const fut = evalue("chauffage . fut pac hybride");
		const fch = evalue("chauffage . systeme . fch", scope);
		const bch = evalue("chauffage . emission . bch", scope).total;
		const int = evalue("chauffage . emission . int", scope);
		const ich = evalue("chauffage . emission . ich 1", scope);
		return isPacHybride(scope.generateur)
			? bch * (1 - fch) * ich * int * fut
			: bch * (1 - fch) * ich * int;
	},
});

const cch2 = defineRule({
	titre: "Consommation de chauffage - Partie chaudière des PAC hybrides",
	unite: "kWh/an",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.3", "§9.1.4.3", "§9.2"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (!isPacHybride(scope.generateur)) return 0;
		const bch = evalue("chauffage . emission . bch", scope).total;
		const fch = evalue("chauffage . systeme . fch", scope);
		const int = evalue("chauffage . emission . int", scope);
		const ich = evalue("chauffage . emission . ich 2", scope);
		const fut = evalue("chauffage . fut pac hybride");
		return bch * (1 - fch) * ich * int * (1 - fut);
	},
});

const bch = defineRule({
	titre: "Besoins de chauffage",
	unite: "kWh",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.3", "§9.1.4.3", "§9.2"] },
	formule: ({ evalue }: Context, scope: Scope): Totalise<ParMois<number>> => {
		const bch = evalue("chauffage . systeme . bch", scope);
		const rdim = evalue("chauffage . emission . rdim", scope);
		return totalise(createParMois((m) => bch[m] * rdim));
	},
});

const rdim = defineRule({
	titre: "Ratio de dimensionnement",
	source: {
		texte: "3CL-DPE 2021",
		sections: ["§9.1.3", "§9.1.4.3", "§9.2", "§9.10"],
	},
	formule: (ctx: Context, scope: Scope): number =>
		1 / scope.reseau.emissions.length,
});

const int = defineRule({
	titre: "Facteur d'intermittence",
	source: { texte: "3CL-DPE 2021", sections: ["§8"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const gv = evalue("enveloppe . gv");
		const sh = evalue("diagnostic . sh");
		const hsp = evalue("diagnostic . hsp");
		const i0 = evalue("chauffage . emission . i0", scope);
		const G = gv / (sh * hsp);
		return i0 / (1 + 0.1 * (G - 1));
	},
});

const i0 = defineRule({
	titre: "Coefficient d'intermittence",
	source: { texte: "3CL-DPE 2021", sections: ["§8"] },
	formule: ({ evalue, situation }: Context, scope: Scope): number =>
		tables["chauffage . i0"].get({
			...evalue("chauffage . systeme . intermittence", scope),
			type_batiment: situation.batiment.type,
			type_chauffage: TypeChauffage.central,
			type_emission: evalue("chauffage . emission . type", scope),
			inertie: evalue("enveloppe . inertie"),
			chauffage_collectif: scope.generateur.position.generateur_collectif,
			comptage_individuel: scope.installation.comptage_individuel,
			regulation_zonale: evalue(
				"chauffage . systeme . regulation zonale",
				scope,
			),
		}),
});

const ich = defineRule({
	titre: "Inverse du rendement global",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.3"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const fut = evalue("chauffage . fut pac hybride");
		const ich1 = evalue("chauffage . emission . ich 1", scope);
		const ich2 = evalue("chauffage . emission . ich 2", scope);
		return ich1 * fut + ich2 * (1 - fut);
	},
});

const ich1 = defineRule({
	titre: "Inverse du rendement global - Partie principale",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.3"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		const rg = evalue("chauffage . systeme . rg . 1", scope);
		const rd = evalue("chauffage . systeme . rd", scope);
		const re = evalue("chauffage . emission . re", scope);
		const rr = evalue("chauffage . emission . rr", scope);
		return 1 / (rg * rd * re * rr);
	},
});

const ich2 = defineRule({
	titre: "Inverse du rendement global - Partie secondaire",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.3"] },
	formule: ({ evalue }: Context, scope: Scope): number => {
		if (!isPacHybride(scope.generateur))
			return evalue("chauffage . emission . ich 1", scope);

		const rg = evalue("chauffage . systeme . rg . 2", scope);
		const rd = evalue("chauffage . systeme . rd", scope);
		const re = evalue("chauffage . emission . re", scope);
		const rr = evalue("chauffage . emission . rr", scope);
		return 1 / (rg * rd * re * rr);
	},
});

const re = defineRule({
	titre: "Rendement d'émission",
	source: { texte: "3CL-DPE 2021", sections: ["§12.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/50" },
	],
	formule: ({ evalue }: Context, scope: Scope): number => {
		switch (evalue("chauffage . emission . type", scope)) {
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
	formule: ({ evalue }: Context, scope: Scope): number => {
		const { generateur } = scope;
		switch (evalue("chauffage . emission . type", scope)) {
			case TypeEmission.plancher_chauffant:
			case TypeEmission.plafond_chauffant:
				return generateur.position.generateur_collectif ? 0.9 : 0.95;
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
	formule: (
		ctx: Context,
		scope: Scope,
	): Exclude<TypeEmission, typeof TypeEmission.air_souffle> => {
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
