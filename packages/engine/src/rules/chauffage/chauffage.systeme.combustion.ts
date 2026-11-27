import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import type { Scope as _Scope } from "./chauffage.systeme.js";
import type { Totalise, ParTauxCharge } from "../../types.js";

import { TauxCharge } from "@open-dpe-logement/schemas/chauffage";

import {
	type SystemeHydraulique,
	type SystemeAeraulique,
	type SystemeDivise,
	isSystemeHydraulique,
	isSystemeAeraulique,
	isSystemeDivise,
} from "@open-dpe-logement/schemas/chauffage/systeme";

import {
	type Generateur,
	type ChaudiereCombustion,
	type PoeleBouilleur,
	type GenerateurInconnu,
	type GenerateurAirChaudCombustion,
	type RadiateurGaz,
	type PacHybride,
	isGenerateurInconnu,
	isChaudiereCombustion,
	isChaudiereGaz,
	isChaudiereFioul,
	isPacHybride,
	isPacHybrideGaz,
	isPacHybrideFioul,
	isPoeleBouilleur,
	isGenerateurAirChaudCombustion,
	isRadiateurGaz,
	ModeCombustion,
} from "@open-dpe-logement/schemas/generateur";

/** Système dont le générateur relève des valeurs forfaitaires de combustion. */
type Scope = _Scope<
	| SystemeHydraulique<
			PacHybride | ChaudiereCombustion | PoeleBouilleur | GenerateurInconnu
	  >
	| SystemeAeraulique<GenerateurAirChaudCombustion>
	| SystemeDivise<RadiateurGaz | GenerateurAirChaudCombustion>
>;

const condition = (ctx: Context, scope: _Scope): scope is Scope => {
	return (
		(isSystemeHydraulique(scope) &&
			(isPacHybride(scope.generateur) ||
				isChaudiereCombustion(scope.generateur) ||
				isPoeleBouilleur(scope.generateur) ||
				isGenerateurInconnu(scope.generateur))) ||
		(isSystemeAeraulique(scope) &&
			isGenerateurAirChaudCombustion(scope.generateur)) ||
		(isSystemeDivise(scope) &&
			(isRadiateurGaz(scope.generateur) ||
				isGenerateurAirChaudCombustion(scope.generateur)))
	);
};

const rg = defineRule({
	titre: "Rendement de génération des systèmes à combustion",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.4"] },
	condition,
	formule: ({ evalue }: Context, scope: Scope): number => {
		const { generateur } = scope;
		const energie = isPacHybride(generateur)
			? generateur.bienergie
			: evalue("generateur . energie", generateur);
		const qp0 = evalue("generateur . qp0", generateur);
		const pveil = evalue("generateur . pveil", generateur);
		const pmfou = evalue("chauffage . systeme . combustion . pmfou", scope);
		const pmcons = evalue("chauffage . systeme . combustion . pmcons", scope);
		const kpcs = evalue("kpcs")[energie];
		return (
			(pmfou / (pmcons + 0.45 * (qp0 * kpcs) + (pveil / 1000) * kpcs)) * kpcs
		);
	},
});

const pmcons = defineRule({
	titre: "Puissance moyenne consommée",
	unite: "kW PCS",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.3"] },
	condition,
	formule: ({ evalue }: Context, scope: Scope): number => {
		const pcons = evalue("chauffage . systeme . combustion . pcons", scope);
		return Object.values(TauxCharge).reduce((acc, t) => acc + pcons[t], 0);
	},
});

const pcons = defineRule({
	titre: "Puissances consommées",
	unite: "kW PCS",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.3"] },
	condition,
	formule: ({ evalue }: Context, scope: Scope): ParTauxCharge<number> => {
		const pfou = evalue("chauffage . systeme . combustion . pfou", scope);
		const p = evalue("chauffage . systeme . combustion . p", scope);
		const qp = evalue("chauffage . systeme . combustion . qp", scope);
		return parTauxCharge((x) => (p[x] ? pfou[x] * ((p[x] + qp[x]) / p[x]) : 0));
	},
});

const pmfou = defineRule({
	titre: "Puissance moyenne fournie",
	unite: "kW PCS",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.3"] },
	condition,
	formule: ({ evalue }: Context, scope: Scope): number => {
		const pfou = evalue("chauffage . systeme . combustion . pfou", scope);
		return Object.values(TauxCharge).reduce((acc, t) => acc + pfou[t], 0);
	},
});

const pfou = defineRule({
	titre: "Puissances fournies",
	unite: "kW PCS",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.3"] },
	condition,
	formule: ({ evalue }: Context, scope: Scope): ParTauxCharge<number> => {
		const p = evalue("chauffage . systeme . combustion . p", scope);
		const coeff_pond_final = evalue(
			"chauffage . systeme . combustion . coeff pond final",
			scope,
		);
		return parTauxCharge((x) => p[x] * coeff_pond_final[x]);
	},
});

const p = defineRule({
	titre: "Puissance au point de fonctionnement x",
	unite: "kW PCS",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.3"] },
	condition,
	formule: ({ evalue }: Context, scope: Scope): ParTauxCharge<number> => {
		const tch_final = evalue(
			"chauffage . systeme . combustion . tch final",
			scope,
		);
		const pn = evalue("chauffage . systeme . combustion . pn", scope);
		return parTauxCharge((x) => tch_final[x] * pn);
	},
});

const pn = defineRule({
	titre: "Puissance nominale",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.3"] },
	condition,
	formule: ({ evalue, situation }: Context, scope: Scope): number => {
		const { generateur } = scope;
		const cascade = situation.chauffage.cascades.find((item) =>
			item.generateurs.some((gen) => gen.reference === generateur.reference),
		);
		if (!cascade) return evalue("generateur . pn", generateur);

		return cascade.generateurs[0]!.reference === generateur.reference
			? evalue("chauffage . cascade . pn 1", cascade)
			: evalue("chauffage . cascade . pn 2", cascade);
	},
});

const qp = defineRule({
	titre: "Pertes au point de fonctionnement x",
	unite: "kW PCS",
	source: {
		texte: "3CL-DPE 2021",
		sections: ["§13.2.1.5", "§13.2.1.6", "§13.2.2.1", "§13.2.2.2", "§13.2.2.3"],
	},
	condition,
	formule: ({ evalue }: Context, scope: Scope): ParTauxCharge<number> => {
		const { generateur } = scope;
		const energie = isPacHybride(generateur)
			? generateur.bienergie
			: evalue("generateur . energie", generateur);
		const tch = evalue("chauffage . systeme . combustion . tch final", scope);
		const pn = evalue("chauffage . systeme . combustion . pn", scope);
		const kpcs = evalue("kpcs")[energie];
		const rpn = (evalue("generateur . rpn", generateur) * 100) / kpcs;
		const qp0 = evalue("generateur . qp0", generateur) * kpcs;
		switch (true) {
			case isChaudiereGaz(generateur):
			case isChaudiereFioul(generateur):
			case isPacHybrideGaz(generateur):
			case isPacHybrideFioul(generateur):
			case isGenerateurInconnu(generateur): {
				const mode_combustion = evalue(
					"generateur . mode combustion",
					generateur,
				);
				const qp30 = evalue("chauffage . generateur . qp30", generateur);
				const qp100 = evalue("chauffage . generateur . qp100", generateur);
				const tch = evalue(
					"chauffage . systeme . combustion . tch final",
					scope,
				);
				return parTauxCharge((x) => {
					switch (mode_combustion) {
						case ModeCombustion.standard: {
							return tch[x] < 0.3
								? ((qp30 - 0.15 * qp0) * tch[x]) / 0.3 + 0.15 * qp0
								: ((qp100 - qp30) * tch[x]) / 0.7 +
										qp30 -
										((qp100 - qp30) * 0.3) / 0.7;
						}
						case ModeCombustion.basse_temperature:
						case ModeCombustion.condensation: {
							const qp15 = qp30 / 2;
							if (tch[x] < 0.15) {
								return ((qp15 - 0.15 * qp0) * tch[x]) / 0.15 + 0.15 * qp0;
							} else if (tch[x] < 0.3) {
								return (
									((qp30 - qp15) * tch[x]) / 0.15 +
									qp15 -
									((qp30 - qp15) * 0.15) / 0.15
								);
							} else {
								return (
									((qp100 - qp30) * tch[x]) / 0.7 +
									qp30 -
									((qp100 - qp30) * 0.3) / 0.7
								);
							}
						}
					}
				});
			}

			case isRadiateurGaz(generateur):
				return parTauxCharge((x) => 1.04 * ((100 - rpn) / rpn) * pn * tch[x]);

			default: {
				const qp50 = evalue("chauffage . generateur . qp50", generateur);
				const qp100 = evalue("chauffage . generateur . qp100", generateur);
				return parTauxCharge((x) =>
					tch[x] < 0.5
						? ((qp50 - 0.15 * qp0) * tch[x]) / 0.5 + 0.15 * qp0
						: ((qp100 - qp50) * tch[x]) / 0.5 + 2 * qp50 - qp100,
				);
			}
		}
	},
});

const coeff_pond = defineRule({
	titre: "Coefficient de pondération",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.1"] },
	formule: (ctx: Context): ParTauxCharge<number> => ({
		[TauxCharge[5]]: 0.1,
		[TauxCharge[15]]: 0.25,
		[TauxCharge[25]]: 0.2,
		[TauxCharge[35]]: 0.15,
		[TauxCharge[45]]: 0.1,
		[TauxCharge[55]]: 0.1,
		[TauxCharge[65]]: 0.05,
		[TauxCharge[75]]: 0.025,
		[TauxCharge[85]]: 0.025,
		[TauxCharge[95]]: 0,
	}),
});

const coeff_pond_dim = defineRule({
	titre: "Coefficient de pondération dimensionné",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.2"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/51" },
	],
	formule: ({ evalue }: Context): ParTauxCharge<number> =>
		evalue("chauffage . systeme . combustion . coeff pond"),
});

const coeff_pond_final = defineRule({
	titre: "Coefficient de pondération final",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.2", "§13.2.1.3.2"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/51" },
	],
	condition,
	formule: (
		{ evalue, situation }: Context,
		scope: Scope,
	): ParTauxCharge<number> => {
		const { generateur } = scope;
		const cascade = situation.chauffage.cascades.find((item) =>
			item.generateurs.some((gen) => gen.reference === generateur.reference),
		);
		const coeff_pond_dim = evalue(
			"chauffage . systeme . combustion . coeff pond dim",
		);

		if (!cascade) return coeff_pond_dim;

		const ctch = evalue("chauffage . systeme . combustion . ctch", scope);
		const tch_dim = evalue("chauffage . systeme . combustion . tch dim", scope);
		return parTauxCharge((x) =>
			ctch.total > 0
				? ((ctch[x] / tch_dim[x]) * coeff_pond_dim[x]) / ctch.total
				: 0,
		);
	},
});

const tch = defineRule({
	titre: "Point de fonctionnement",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.1"] },
	formule: (ctx: Context): ParTauxCharge<number> =>
		parTauxCharge((x) => x / 100),
});

const tch_dim = defineRule({
	titre: "Point de fonctionnement dimensionné",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.2"] },
	condition,
	formule: (ctx: Context, scope: Scope): ParTauxCharge<number> => {
		const tch = ctx.evalue("chauffage . systeme . combustion . tch");
		const cdimref = ctx.evalue(
			"chauffage . systeme . combustion . cdimref",
			scope,
		);
		return cdimref
			? parTauxCharge((x) =>
					x === 95 ? tch[x] : Math.min(tch[x] / cdimref, 1),
				)
			: parTauxCharge((x) => tch[x]);
	},
});

const tch_final = defineRule({
	titre: "Point de fonctionnement final",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.2", "§13.2.1.3"] },
	condition,
	formule: (
		{ evalue, situation }: Context,
		scope: Scope,
	): ParTauxCharge<number> => {
		const { generateur } = scope;
		const cascade = situation.chauffage.cascades.find((item) =>
			item.generateurs.some((gen) => gen.reference === generateur.reference),
		);
		const tch_dim = evalue("chauffage . systeme . combustion . tch dim", scope);
		if (!cascade) return parTauxCharge((x) => tch_dim[x]);

		const ctch = evalue("chauffage . systeme . combustion . ctch", scope);
		const prel =
			cascade.generateurs[0]!.reference === generateur.reference
				? evalue("chauffage . cascade . prel 1", cascade)
				: evalue("chauffage . cascade . prel 2", cascade);

		return parTauxCharge((x) => Math.min(1, ctch[x] / prel));
	},
});

const cdimref = defineRule({
	titre:
		"Coefficient de pondération permettant de prendre en compte les charges partielles",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.2"] },
	condition,
	formule: ({ evalue, situation }: Context, scope: Scope): number => {
		const { installation } = scope;
		const enCascade = (item: Generateur): boolean =>
			situation.chauffage.cascades.some((cascade) =>
				cascade.generateurs.some((gen) => gen.reference === item.reference),
			);
		const dansLaZone = (item: Generateur): boolean =>
			installation.systemes.some(
				(systeme) => systeme.generateur.reference === item.reference,
			);

		// Puissance installée des cascades de la zone : la puissance totale de la
		// cascade est affectée aux deux générateurs modélisés (§13.2.1.3)
		const pn_cascades = situation.chauffage.cascades
			.filter((cascade) => cascade.generateurs.some(dansLaZone))
			.map((cascade) => evalue("chauffage . cascade . pn", cascade))
			.reduce((acc, pn) => acc + pn, 0);

		// Puissance installée des générateurs à combustion indépendants de la zone
		const pn_independants = situation.generateurs
			.filter((item) => dansLaZone(item) && !enCascade(item))
			.filter(
				(item) =>
					isChaudiereCombustion(item) ||
					isPacHybride(item) ||
					isPoeleBouilleur(item) ||
					isGenerateurInconnu(item) ||
					isGenerateurAirChaudCombustion(item) ||
					isRadiateurGaz(item),
			)
			.map((item) => evalue("generateur . pn", item))
			.reduce((acc, pn) => acc + pn, 0);

		const pn = pn_cascades + pn_independants;
		const gv = evalue("enveloppe . gv");
		const tcons = evalue("chauffage . tcons");
		const tbase = evalue("climat . tbase");
		return (1000 * pn) / (gv * (tcons - tbase));
	},
});

const ctch = defineRule({
	titre: "Contribution au taux de charge au point de fonctionnement x",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1.3.1", "§13.2.1.3.2"] },
	condition,
	formule: (
		{ evalue, situation }: Context,
		scope: Scope,
	): Totalise<ParTauxCharge<number>> => {
		const { generateur } = scope;
		const cascade = situation.chauffage.cascades.find((item) =>
			item.generateurs.some((gen) => gen.reference === generateur.reference),
		);

		if (!cascade) return { ...parTauxCharge(() => 1), total: 1 };

		const priorite = evalue("chauffage . cascade . priorite", cascade);
		const prel1 = evalue("chauffage . cascade . prel 1", cascade);
		const prel2 = evalue("chauffage . cascade . prel 2", cascade);
		const tch_dim = evalue("chauffage . systeme . combustion . tch dim", scope);
		const coeff_pond_dim = evalue(
			"chauffage . systeme . combustion . coeff pond dim",
		);

		const ctch1 = priorite
			? parTauxCharge((x) => Math.min(prel1, tch_dim[x]))
			: parTauxCharge((x) => prel1 * tch_dim[x]);

		const ctch2 = priorite
			? parTauxCharge((x) => Math.min(prel2, tch_dim[x] - ctch1[x]))
			: parTauxCharge((x) => prel2 * tch_dim[x]);

		return cascade.generateurs[0]!.reference === generateur.reference
			? {
					...ctch1,
					total: Object.values(TauxCharge).reduce(
						(s, x) => s + (ctch1[x] / tch_dim[x]) * coeff_pond_dim[x],
						0,
					),
				}
			: {
					...ctch2,
					total: Object.values(TauxCharge).reduce(
						(s, x) => s + (ctch2[x] / tch_dim[x]) * coeff_pond_dim[x],
						0,
					),
				};
	},
});

const parTauxCharge = <T>(fn: (x: TauxCharge) => T): ParTauxCharge<T> => {
	const result: Partial<ParTauxCharge<T>> = {};
	for (const x of Object.values(TauxCharge)) result[x] = fn(x);
	return result as ParTauxCharge<T>;
};

export default {
	"chauffage . systeme . combustion . rg": rg,
	"chauffage . systeme . combustion . pmfou": pmfou,
	"chauffage . systeme . combustion . pfou": pfou,
	"chauffage . systeme . combustion . pmcons": pmcons,
	"chauffage . systeme . combustion . pcons": pcons,
	"chauffage . systeme . combustion . p": p,
	"chauffage . systeme . combustion . pn": pn,
	"chauffage . systeme . combustion . qp": qp,
	"chauffage . systeme . combustion . coeff pond": coeff_pond,
	"chauffage . systeme . combustion . coeff pond dim": coeff_pond_dim,
	"chauffage . systeme . combustion . coeff pond final": coeff_pond_final,
	"chauffage . systeme . combustion . tch": tch,
	"chauffage . systeme . combustion . tch dim": tch_dim,
	"chauffage . systeme . combustion . tch final": tch_final,
	"chauffage . systeme . combustion . cdimref": cdimref,
	"chauffage . systeme . combustion . ctch": ctch,
};
