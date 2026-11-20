import * as s from "@open-dpe-logement/schemas";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import { NonApplicable } from "../../types.js";

type Scope<
	T extends s.generateur.GenerateurChauffage = s.generateur.GenerateurChauffage,
> = T;

/** Générateurs dont la perte à 30 % de charge est applicable. */
const isQp30 = (
	scope: Scope,
): scope is Scope<
	| s.generateur.PacHybrideGaz
	| s.generateur.PacHybrideFioul
	| s.generateur.ChaudiereGaz
	| s.generateur.ChaudiereFioul
	| s.generateur.GenerateurInconnu
> =>
	s.generateur.isPacHybrideGaz(scope) ||
	s.generateur.isPacHybrideFioul(scope) ||
	s.generateur.isChaudiereGaz(scope) ||
	s.generateur.isChaudiereFioul(scope) ||
	s.generateur.isGenerateurInconnu(scope);

/** Générateurs dont la perte à 50 % de charge est applicable. */
const isQp50 = (
	scope: Scope,
): scope is Scope<
	| s.generateur.PacHybrideBois
	| s.generateur.ChaudiereBois
	| s.generateur.ChaudiereCharbon
	| s.generateur.PoeleBouilleur
	| s.generateur.GenerateurAirChaudCombustion
> =>
	s.generateur.isPacHybrideBois(scope) ||
	s.generateur.isChaudiereBois(scope) ||
	s.generateur.isChaudiereCharbon(scope) ||
	s.generateur.isPoeleBouilleur(scope) ||
	s.generateur.isGenerateurAirChaudCombustion(scope);

/** Générateurs dont la perte à 100 % de charge est applicable. */
const isQp100 = (
	scope: Scope,
): scope is Scope<
	| s.generateur.PacHybrideBois
	| s.generateur.PacHybrideGaz
	| s.generateur.PacHybrideFioul
	| s.generateur.ChaudiereGaz
	| s.generateur.ChaudiereBois
	| s.generateur.ChaudiereFioul
	| s.generateur.ChaudiereCharbon
	| s.generateur.PoeleBouilleur
	| s.generateur.GenerateurAirChaudCombustion
	| s.generateur.GenerateurInconnu
> =>
	s.generateur.isPacHybride(scope) ||
	s.generateur.isChaudiereGaz(scope) ||
	s.generateur.isChaudiereBois(scope) ||
	s.generateur.isChaudiereFioul(scope) ||
	s.generateur.isChaudiereCharbon(scope) ||
	s.generateur.isPoeleBouilleur(scope) ||
	s.generateur.isGenerateurAirChaudCombustion(scope) ||
	s.generateur.isGenerateurInconnu(scope);

const generateur = defineRule({
	titre: "Données calculées du générateur de chauffage",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		pch: number;
		qp30: number | NonApplicable;
		qp50: number | NonApplicable;
		qp100: number | NonApplicable;
	} => ({
		pch: get("chauffage . generateur . pch", scope),
		qp30: isQp30(scope)
			? get("chauffage . generateur . qp30", scope)
			: NonApplicable,
		qp50: isQp50(scope)
			? get("chauffage . generateur . qp50", scope)
			: NonApplicable,
		qp100: isQp100(scope)
			? get("chauffage . generateur . qp100", scope)
			: NonApplicable,
	}),
});

const pch = defineRule({
	titre: "Puissance de chauffage",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2.4"] },
	evaluate: ({ get, situation }: Context, scope: Scope): number =>
		situation.chauffage.installations
			.flatMap((installation) =>
				installation.systemes.map((systeme) => ({ ...systeme, installation })),
			)
			.filter((item) => item.generateur.reference === scope.reference)
			.reduce((acc, item) => acc + get("chauffage . systeme . pch", item), 0),
});

const qp30 = defineRule({
	titre: "Pertes à 30% de la puissance nominale",
	unite: "kW PCS",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1"] },
	evaluate: (
		{ get }: Context,
		scope: Scope<
			| s.generateur.PacHybrideGaz
			| s.generateur.PacHybrideFioul
			| s.generateur.ChaudiereGaz
			| s.generateur.ChaudiereFioul
			| s.generateur.GenerateurInconnu
		>,
	): number => {
		const energie = s.generateur.isPacHybride(scope)
			? scope.bienergie
			: get("generateur . energie", scope);

		const kpcs = get("kpcs")[energie];
		const mode_combustion = get("generateur . mode combustion", scope);
		const regulation = get("generateur . regulation", scope);
		const pn = get("generateur . pn", scope);
		const rpint = (get("generateur . rpint", scope) * 100) / kpcs;
		const tfonc = regulation
			? get("generateur . tfonc30", scope)
			: get("generateur . tfonc100", scope);

		switch (mode_combustion) {
			case s.generateur.ModeCombustion.standard:
			case null:
				return (
					0.3 *
					pn *
					((100 - (rpint + 0.1 * (50 - tfonc))) / (rpint + 0.1 * (50 - tfonc)))
				);
			case s.generateur.ModeCombustion.basse_temperature:
				return (
					0.3 *
					pn *
					((100 - (rpint + 0.1 * (40 - tfonc))) / (rpint + 0.1 * (40 - tfonc)))
				);
			case s.generateur.ModeCombustion.condensation:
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
	evaluate: (
		{ get }: Context,
		scope: Scope<
			| s.generateur.PacHybrideBois
			| s.generateur.ChaudiereBois
			| s.generateur.ChaudiereCharbon
			| s.generateur.PoeleBouilleur
			| s.generateur.GenerateurAirChaudCombustion
		>,
	): number => {
		const energie = s.generateur.isPacHybride(scope)
			? scope.bienergie
			: get("generateur . energie", scope);
		const kpcs = get("kpcs")[energie];
		const pn = get("generateur . pn", scope);
		const rpint = (get("generateur . rpint", scope) * 100) / kpcs;
		return 0.5 * pn * ((100 - rpint) / rpint);
	},
});

const qp100 = defineRule({
	titre: "Pertes à 100% de la puissance nominale",
	unite: "kW PCS",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1", "§13.2.2"] },
	evaluate: (
		{ get }: Context,
		scope: Scope<
			| s.generateur.PacHybrideBois
			| s.generateur.PacHybrideGaz
			| s.generateur.PacHybrideFioul
			| s.generateur.ChaudiereGaz
			| s.generateur.ChaudiereBois
			| s.generateur.ChaudiereFioul
			| s.generateur.ChaudiereCharbon
			| s.generateur.PoeleBouilleur
			| s.generateur.GenerateurAirChaudCombustion
			| s.generateur.GenerateurInconnu
		>,
	): number => {
		const energie = s.generateur.isPacHybride(scope)
			? scope.bienergie
			: get("generateur . energie", scope);
		const kpcs = get("kpcs")[energie];
		const pn = get("generateur . pn", scope);
		const rpn = (get("generateur . rpn", scope) * 100) / kpcs;

		switch (true) {
			case s.generateur.isChaudiereBois(scope):
			case s.generateur.isPacHybrideBois(scope):
			case s.generateur.isPoeleBouilleur(scope):
			case s.generateur.isChaudiereCharbon(scope):
			case s.generateur.isGenerateurAirChaudCombustion(scope):
				return pn * ((100 - rpn) / rpn);

			default: {
				const tfonc100 = get("generateur . tfonc100", scope);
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
	"chauffage . generateur": generateur,
	"chauffage . generateur . pch": pch,
	"chauffage . generateur . qp30": qp30,
	"chauffage . generateur . qp50": qp50,
	"chauffage . generateur . qp100": qp100,
};
