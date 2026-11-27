import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import tables from "../../tables/index.js";
import type { Totalise, ParMois, Performance } from "../../types.js";

import {
	totalise,
	createParMois,
	mergePerformances,
} from "../../mecanisms/index.js";

import { Energie, Usage } from "@open-dpe-logement/schemas/common";

import {
	type Generateur,
	type GenerateurChauffage,
	type GenerateurEcs,
	type GenerateurInconnu,
	type PacHybride,
	type ChaudiereCombustion,
	type PoeleBouilleur,
	type ChauffeEauGaz,
	type GenerateurAirChaudCombustion,
	type RadiateurGaz,
	isGenerateurChauffage,
	isGenerateurEcs,
	isGenerateurInconnu,
	isPacHybride,
	isChaudiereCombustion,
	isChaudiereGaz,
	isChaudiereFioul,
	isChaudiereBois,
	isChaudiereCharbon,
	isPoeleBouilleur,
	isChauffeEauGaz,
	isGenerateurAirChaudCombustion,
	isRadiateurGaz,
	isPacHybrideGaz,
	isPacHybrideFioul,
	isPacHybrideBois,
	isReseauUrbain,
	TypeGenerateur,
	EnergieGenerateur,
	ModeCombustion,
} from "@open-dpe-logement/schemas/generateur";

export type Scope<T extends Generateur = Generateur> = T;

type GenerateurCombustion =
	| PacHybride
	| ChaudiereCombustion
	| PoeleBouilleur
	| ChauffeEauGaz
	| GenerateurInconnu
	| GenerateurAirChaudCombustion
	| RadiateurGaz;

const isGenerateurCombustion = (
	scope: Scope,
): scope is Scope<GenerateurCombustion> =>
	isPacHybride(scope) ||
	isChaudiereCombustion(scope) ||
	isPoeleBouilleur(scope) ||
	isChauffeEauGaz(scope) ||
	isGenerateurInconnu(scope) ||
	isGenerateurAirChaudCombustion(scope) ||
	isRadiateurGaz(scope);

const generateur_chauffage_ecs = (
	ctx: Context,
	scope: Scope,
): scope is Scope<GenerateurChauffage | GenerateurEcs> =>
	isGenerateurChauffage(scope) || isGenerateurEcs(scope);

const cef = defineRule({
	titre: "Consommation d'énergie finale",
	unite: "kWh/an",
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("chauffage . systemes")
				.filter(({ generateur }) => generateur.reference === scope.reference)
				.map((systeme) => evalue("chauffage . systeme . cef", systeme)),
			...evalue("ecs . systemes")
				.filter(({ generateur }) => generateur.reference === scope.reference)
				.map((systeme) => evalue("ecs . systeme . cef", systeme)),
			...evalue("refroidissement . systemes")
				.filter(({ generateur }) => generateur.reference === scope.reference)
				.map((systeme) => evalue("refroidissement . systeme . cef", systeme)),
		),
});

const cep = defineRule({
	titre: "Consommation d'énergie primaire",
	unite: "kWh/an",
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("chauffage . systemes")
				.filter(({ generateur }) => generateur.reference === scope.reference)
				.map((systeme) => evalue("chauffage . systeme . cep", systeme)),
			...evalue("ecs . systemes")
				.filter(({ generateur }) => generateur.reference === scope.reference)
				.map((systeme) => evalue("ecs . systeme . cep", systeme)),
			...evalue("refroidissement . systemes")
				.filter(({ generateur }) => generateur.reference === scope.reference)
				.map((systeme) => evalue("refroidissement . systeme . cep", systeme)),
		),
});

const eges = defineRule({
	titre: "Émissions de gaz à effet de serre",
	unite: "kgCO2/an",
	formule: ({ evalue }: Context, scope: Scope): Performance =>
		mergePerformances(
			...evalue("chauffage . systemes")
				.filter(({ generateur }) => generateur.reference === scope.reference)
				.map((systeme) => evalue("chauffage . systeme . eges", systeme)),
			...evalue("ecs . systemes")
				.filter(({ generateur }) => generateur.reference === scope.reference)
				.map((systeme) => evalue("ecs . systeme . eges", systeme)),
			...evalue("refroidissement . systemes")
				.filter(({ generateur }) => generateur.reference === scope.reference)
				.map((systeme) => evalue("refroidissement . systeme . eges", systeme)),
		),
});

const pn = defineRule({
	titre: "Puissance nominale",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2.4"] },
	condition: generateur_chauffage_ecs,
	formule: (
		{ evalue }: Context,
		scope: Scope<GenerateurChauffage | GenerateurEcs>,
	): number => {
		const rp = scope.position.generateur_collectif
			? evalue("diagnostic . rp")
			: 1;

		if (!isReseauUrbain(scope) && scope.signaletique.pn)
			return scope.signaletique.pn * rp;

		const pdim = evalue("generateur . pdim", scope);
		const annee_installation = evalue("generateur . annee installation", scope);

		switch (true) {
			case isChaudiereGaz(scope):
			case isChaudiereFioul(scope):
			case isGenerateurInconnu(scope): {
				const chaudiere_murale_2006 = !isGenerateurInconnu(scope)
					? scope.type === TypeGenerateur.chaudiere_murale &&
						annee_installation >= 2006
					: false;

				if (pdim <= 5) return chaudiere_murale_2006 ? 5 * rp : 18 * rp;
				if (pdim <= 10) return chaudiere_murale_2006 ? 10 * rp : 18 * rp;
				if (pdim <= 13) return chaudiere_murale_2006 ? 13 * rp : 18 * rp;
				if (pdim <= 18) return 18 * rp;
				if (pdim <= 24) return 24 * rp;
				if (pdim <= 28) return 28 * rp;
				if (pdim <= 32) return 32 * rp;
				if (pdim <= 40) return 40 * rp;
				return (Math.trunc(pdim / 5) + 1) * 5 * rp;
			}
			default:
				return pdim * rp;
		}
	},
});

const pdim = defineRule({
	titre: "Puissance de dimensionnement",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2.4"] },
	condition: generateur_chauffage_ecs,
	formule: (
		{ evalue }: Context,
		scope: Scope<GenerateurChauffage | GenerateurEcs>,
	): number => {
		const usages = evalue("generateur . usages", scope);
		if (isGenerateurChauffage(scope)) {
			const pch = evalue("chauffage . generateur . pch", scope);
			return usages.includes(Usage.ecs) && isGenerateurEcs(scope)
				? Math.max(pch, evalue("ecs . generateur . pecs", scope))
				: pch;
		} else {
			const pecs = evalue("ecs . generateur . pecs", scope);
			return usages.includes(Usage.chauffage) && isGenerateurChauffage(scope)
				? Math.max(pecs, evalue("chauffage . generateur . pch", scope))
				: pecs;
		}
	},
});

const paux = defineRule({
	titre: "Puissance auxiliaire",
	unite: "W",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1", "§17.3"] },
	condition: generateur_chauffage_ecs,
	formule: (
		{ evalue }: Context,
		scope: Scope<GenerateurChauffage | GenerateurEcs>,
	): number => {
		if (scope.position.generateur_multi_batiment) return 0;
		const pn = evalue("generateur . pn", scope);
		switch (true) {
			case isChaudiereBois(scope):
			case isPacHybrideBois(scope):
				return evalue("generateur . ventouse", scope)
					? 73.3 + 10.5 * (pn > 70 ? 70 : pn)
					: 0;
			case isChaudiereGaz(scope):
			case isChaudiereFioul(scope):
			case isPacHybrideGaz(scope):
			case isPacHybrideFioul(scope):
				return 20 + 1.6 * (pn > 400 ? 400 : pn);
			case isGenerateurAirChaudCombustion(scope):
				return 4 * (pn > 300 ? 300 : pn);
			case isRadiateurGaz(scope):
				return 40;
			default:
				return 0;
		}
	},
});

const qgen_rec = defineRule({
	titre: "Pertes de génération récupérables",
	unite: "Wh",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.1"] },
	condition: generateur_chauffage_ecs,
	formule: (
		{ evalue }: Context,
		scope: Scope<GenerateurChauffage | GenerateurEcs>,
	): Totalise<ParMois<number>> => {
		switch (true) {
			case isPacHybride(scope):
			case isChaudiereCombustion(scope):
			case isPoeleBouilleur(scope):
			case isChauffeEauGaz(scope):
			case isGenerateurInconnu(scope): {
				const qp0 = evalue("generateur . qp0", scope) * 1000;
				const cper = evalue("generateur . ventouse", scope) ? 0.75 : 0.5;
				const dper = evalue("generateur . dper", scope);
				return scope.position.position_volume_chauffe
					? totalise(createParMois((m) => 0.48 * cper * qp0 * dper[m]))
					: totalise(createParMois(() => 0));
			}
			default:
				return totalise(createParMois(() => 0));
		}
	},
});

const dper = defineRule({
	titre: "Durée pendant laquelle les pertes sont récupérées",
	unite: "h",
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.1"] },
	condition: generateur_chauffage_ecs,
	formule: (
		{ evalue }: Context,
		scope: Scope<GenerateurChauffage | GenerateurEcs>,
	): ParMois<number> => {
		const nref = evalue("chauffage . nref");
		const bch_hp = evalue("chauffage . bch hp");
		const pn = evalue("generateur . pn", scope);
		const usages = evalue("generateur . usages", scope);
		return createParMois((m) => {
			switch (true) {
				case usages.includes(Usage.chauffage) && usages.includes(Usage.ecs):
					return Math.min(
						nref[m],
						(1.3 * bch_hp[m]) / (0.3 * pn) + nref[m] * (1790 / 8760),
					);
				case usages.includes(Usage.chauffage):
					return Math.min(nref[m], (1.3 * bch_hp[m]) / (0.3 * pn));
				case usages.includes(Usage.ecs):
					return nref[m] * (1790 / 8760);
				default:
					return 0;
			}
		});
	},
});

const combustion = defineRule({
	titre: "Valeurs forfaitaires de combustion",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2", "§14.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/64" },
	],

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<GenerateurCombustion> => isGenerateurCombustion(scope),

	formule: (
		{ evalue }: Context,
		scope: Scope<GenerateurCombustion>,
	): {
		rpn: number;
		rpint: number;
		qp0: number;
		pveil: number;
	} => {
		const pn = evalue("generateur . pn", scope);
		const annee_installation = evalue("generateur . annee installation", scope);

		switch (true) {
			case isChauffeEauGaz(scope): {
				const mode_combustion = evalue("generateur . mode combustion", scope);

				if (scope.stockage?.volume) {
					const r = tables["generateur . accumulateur gaz"].get({
						annee_installation,
						mode_combustion,
					});
					return {
						rpn: r.Rpn,
						rpint: r.Rpn,
						qp0: (1.5 / 100) * pn,
						pveil: r.Pveilleuse ?? 0,
					};
				}
				// Chauffe-eau instantanné en l'absence de preuve
				const r = tables["generateur . chauffe eau gaz"].get({
					pn,
					annee_installation,
				});
				return {
					rpn: r.Rpn,
					rpint: r.Rpn,
					qp0: r.Qp0({ Pn: pn }),
					pveil: r.Pveilleuse ?? 0,
				};
			}

			case isRadiateurGaz(scope): {
				const rpn =
					annee_installation < 2006
						? pn < 5
							? 0.7
							: 0.73
						: pn < 5
							? 0.8
							: 0.82;
				return {
					rpn,
					rpint: rpn,
					qp0: 0,
					pveil: 0,
				};
			}

			case isGenerateurAirChaudCombustion(scope): {
				const pveil = 0;
				const qp0 =
					pn <= 300
						? (pn * (1.75 - 0.55 * Math.log10(pn))) / 100
						: (300 * (1.75 - 0.55 * Math.log10(300))) / 100;

				if (annee_installation < 2006)
					return { rpn: 0.77, rpint: 0.74, qp0, pveil };

				switch (evalue("generateur . mode combustion", scope)) {
					case ModeCombustion.condensation:
						return { rpn: 0.9, rpint: 0.83, qp0, pveil };
					default:
						return { rpn: 0.84, rpint: 0.77, qp0, pveil };
				}
			}

			case isPacHybrideBois(scope):
			case isChaudiereBois(scope):
			case isPoeleBouilleur(scope):
			case isChaudiereCharbon(scope): {
				const r = tables["generateur . chaudiere bois"].get({
					energie: isPacHybrideBois(scope) ? scope.bienergie : scope.energie,
					annee_installation,
					pn,
				});
				const data = { Pn: pn, logPn: Math.log10(pn) };
				return {
					rpn: r.Rpn(data),
					rpint: r.Rpint(data),
					qp0: r.Qp0(data),
					pveil: 0,
				};
			}
			case isPacHybrideGaz(scope):
			case isChaudiereGaz(scope): {
				const mode_combustion = evalue("generateur . mode combustion", scope);
				const ventouse = evalue("generateur . ventouse", scope);
				const E = ventouse ? 1.75 : 2.5;
				const F = ventouse ? -0.55 : -0.8;
				const r = tables["generateur . chaudiere gaz"].get({
					mode_combustion,
					annee_installation,
					pn,
				});

				const data = { Pn: pn, E, F, logPn: Math.log10(pn) };
				return {
					rpn: r.Rpn(data),
					rpint: r.Rpint(data),
					qp0: r.Qp0(data),
					pveil: r.Pveilleuse ?? 0,
				};
			}

			// Chaudières fioul / Pac hybride fioul / inconnu
			default: {
				const mode_combustion = evalue("generateur . mode combustion", scope);
				const ventouse = evalue("generateur . ventouse", scope);
				const E = ventouse ? 1.75 : 2.5;
				const F = ventouse ? -0.55 : -0.8;
				const r = tables["generateur . chaudiere fioul"].get({
					mode_combustion,
					annee_installation,
					pn,
				});

				const data = { Pn: pn, E, F, logPn: Math.log10(pn) };
				return {
					rpn: r.Rpn(data),
					rpint: r.Rpint(data),
					qp0: r.Qp0(data),
					pveil: r.Pveilleuse ?? 0,
				};
			}
		}
	},
});

const rpn = defineRule({
	titre: "Rendement à pleine charge",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2", "§14.1"] },

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<GenerateurCombustion> => isGenerateurCombustion(scope),

	formule: (
		{ evalue }: Context,
		scope: Scope<GenerateurCombustion>,
	): number => {
		switch (true) {
			case isGenerateurInconnu(scope):
				return evalue("generateur . combustion", scope).rpn;
			default:
				return (
					scope.signaletique.rpn ?? evalue("generateur . combustion", scope).rpn
				);
		}
	},
});

const rpint = defineRule({
	titre: "Rendement à charge intermédiaire",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2"] },

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<
		Exclude<GenerateurCombustion, ChauffeEauGaz | RadiateurGaz>
	> =>
		isGenerateurCombustion(scope) &&
		!isChauffeEauGaz(scope) &&
		!isRadiateurGaz(scope),

	formule: (
		{ evalue }: Context,
		scope: Scope<Exclude<GenerateurCombustion, ChauffeEauGaz | RadiateurGaz>>,
	): number => {
		switch (true) {
			case isGenerateurInconnu(scope):
				return evalue("generateur . combustion", scope).rpint;
			default:
				return (
					scope.signaletique.rpint ??
					evalue("generateur . combustion", scope).rpint
				);
		}
	},
});

const qp0 = defineRule({
	titre: "Pertes à l'arrêt",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2", "§14.1"] },

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<GenerateurCombustion> => isGenerateurCombustion(scope),

	formule: (
		{ evalue }: Context,
		scope: Scope<GenerateurCombustion>,
	): number => {
		switch (true) {
			case isGenerateurInconnu(scope):
				return evalue("generateur . combustion", scope).qp0;
			case isRadiateurGaz(scope):
				return evalue("generateur . combustion", scope).qp0;
			default:
				return (
					scope.signaletique.qp0 || evalue("generateur . combustion", scope).qp0
				);
		}
	},
});

const pveil = defineRule({
	titre: "Puissance de la veilleuse",
	unite: "W",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2"] },

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<GenerateurCombustion> => isGenerateurCombustion(scope),

	formule: (
		{ evalue }: Context,
		scope: Scope<GenerateurCombustion>,
	): number => {
		switch (true) {
			case isRadiateurGaz(scope):
			case isGenerateurAirChaudCombustion(scope):
				return 0;

			case isGenerateurInconnu(scope):
				return evalue("generateur . combustion", scope).pveil;

			default:
				return (
					scope.signaletique.pveilleuse ??
					evalue("generateur . combustion", scope).pveil
				);
		}
	},
});

type UsageGenerateur = Extract<
	Usage,
	typeof Usage.chauffage | typeof Usage.ecs | typeof Usage.refroidissement
>;

const usages = defineRule({
	titre: "Usages",
	formule: ({ evalue }: Context, scope: Scope): UsageGenerateur[] => {
		const usages: UsageGenerateur[] = [];
		const generateurs_ch = evalue("chauffage . generateurs");
		const generateurs_ecs = evalue("ecs . generateurs");
		const generateurs_fr = evalue("refroidissement . generateurs");
		if (generateurs_ch.some(({ reference }) => reference === scope.reference))
			usages.push(Usage.chauffage);
		if (generateurs_ecs.some(({ reference }) => reference === scope.reference))
			usages.push(Usage.ecs);
		if (generateurs_fr.some(({ reference }) => reference === scope.reference))
			usages.push(Usage.refroidissement);

		return usages;
	},
});

const annee_installation = defineRule({
	titre: "Année d'installation",
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	formule: ({ situation }: Context, scope: Scope): number =>
		scope.annee_installation ?? situation.batiment.annee_construction,
});

const energie = defineRule({
	titre: "Type d'énergie",
	source: { texte: "3CL-DPE 2021", sections: ["§17.2.1.1"] },
	formule: (ctx: Context, scope: Scope): EnergieGenerateur =>
		isGenerateurInconnu(scope) ? Energie.fioul : scope.energie,
});

const mode_combustion = defineRule({
	titre: "Mode de combustion",
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<Exclude<GenerateurCombustion, RadiateurGaz>> =>
		isGenerateurCombustion(scope) && !isRadiateurGaz(scope),

	formule: (
		ctx: Context,
		scope: Scope<Exclude<GenerateurCombustion, RadiateurGaz>>,
	): ModeCombustion => {
		switch (true) {
			case isGenerateurInconnu(scope):
				return ModeCombustion.standard;
			default:
				return scope.signaletique.mode_combustion ?? ModeCombustion.standard;
		}
	},
});

const ventouse = defineRule({
	titre: "Présence d'une ventouse",
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<Exclude<GenerateurCombustion, RadiateurGaz>> =>
		isGenerateurCombustion(scope) && !isRadiateurGaz(scope),

	formule: (
		ctx: Context,
		scope: Scope<Exclude<GenerateurCombustion, RadiateurGaz>>,
	): boolean => {
		switch (true) {
			case isGenerateurInconnu(scope):
				return false;
			default:
				return scope.signaletique.ventouse ?? false;
		}
	},
});

const regulation = defineRule({
	titre: "Présence d'une régulation",
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],

	condition: (
		ctx: Context,
		scope: Scope,
	): scope is Scope<PacHybride | ChaudiereCombustion | GenerateurInconnu> =>
		isPacHybride(scope) ||
		isChaudiereCombustion(scope) ||
		isGenerateurInconnu(scope),

	formule: (
		ctx: Context,
		scope: Scope<PacHybride | ChaudiereCombustion | GenerateurInconnu>,
	): boolean => {
		switch (true) {
			case isGenerateurInconnu(scope):
				return false;
			default:
				return scope.signaletique.regulation ?? false;
		}
	},
});

export default {
	"generateur . cef": cef,
	"generateur . cep": cep,
	"generateur . eges": eges,
	"generateur . pn": pn,
	"generateur . pdim": pdim,
	"generateur . paux": paux,
	"generateur . qgen rec": qgen_rec,
	"generateur . dper": dper,
	"generateur . combustion": combustion,
	"generateur . rpn": rpn,
	"generateur . rpint": rpint,
	"generateur . qp0": qp0,
	"generateur . pveil": pveil,
	"generateur . usages": usages,
	"generateur . annee installation": annee_installation,
	"generateur . energie": energie,
	"generateur . mode combustion": mode_combustion,
	"generateur . ventouse": ventouse,
	"generateur . regulation": regulation,
};
