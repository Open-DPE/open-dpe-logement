import * as s from "@open-dpe-logement/schemas";
import { type Context } from "../../context.js";
import { defineRule } from "../rule.js";
import tables from "../../tables/index.js";
import { evalue, totalise, createParMois } from "../../mecanisms/index.js";

import { Energie, ZoneClimatique } from "@open-dpe-logement/schemas/common";
import { type Totalise, type ParMois } from "../../types.js";
import { NonApplicable } from "../../types.js";

export type Scope<T extends Generateur = Generateur> = T;
type Generateur = s.generateur.Generateur;
type GenerateurChauffage = s.generateur.GenerateurChauffage;
type GenerateurEcs = s.generateur.GenerateurEcs;
type GenerateurRefroidissement = s.generateur.GenerateurRefroidissement;

/** Générateurs de chauffage ou d'eau chaude sanitaire. */
const isChauffageOuEcs = (
	scope: Scope,
): scope is Scope<GenerateurChauffage | GenerateurEcs> =>
	s.generateur.isGenerateurChauffage(scope) ||
	s.generateur.isGenerateurEcs(scope);

/** Générateurs à combustion. */
const isCombustion = (
	scope: Scope,
): scope is Scope<
	| s.generateur.PacHybride
	| s.generateur.ChaudiereCombustion
	| s.generateur.PoeleBouilleur
	| s.generateur.ChauffeEauGaz
	| s.generateur.GenerateurInconnu
	| s.generateur.GenerateurAirChaudCombustion
	| s.generateur.RadiateurGaz
> =>
	s.generateur.isPacHybride(scope) ||
	s.generateur.isChaudiereCombustion(scope) ||
	s.generateur.isPoeleBouilleur(scope) ||
	s.generateur.isChauffeEauGaz(scope) ||
	s.generateur.isGenerateurInconnu(scope) ||
	s.generateur.isGenerateurAirChaudCombustion(scope) ||
	s.generateur.isRadiateurGaz(scope);

/** Générateurs à combustion disposant d'un rendement à charge intermédiaire. */
const isChargeIntermediaire = (
	scope: Scope,
): scope is Scope<
	| s.generateur.PacHybride
	| s.generateur.ChaudiereCombustion
	| s.generateur.PoeleBouilleur
	| s.generateur.GenerateurAirChaudCombustion
	| s.generateur.GenerateurInconnu
> =>
	s.generateur.isPacHybride(scope) ||
	s.generateur.isChaudiereCombustion(scope) ||
	s.generateur.isPoeleBouilleur(scope) ||
	s.generateur.isGenerateurAirChaudCombustion(scope) ||
	s.generateur.isGenerateurInconnu(scope);

/** Générateurs dont la température de fonctionnement est applicable. */
const isTemperatureFonctionnement = (
	scope: Scope,
): scope is Scope<
	| s.generateur.ChaudiereGaz
	| s.generateur.ChaudiereFioul
	| s.generateur.PacHybrideGaz
	| s.generateur.PacHybrideFioul
	| s.generateur.GenerateurInconnu
> =>
	s.generateur.isChaudiereGaz(scope) ||
	s.generateur.isChaudiereFioul(scope) ||
	s.generateur.isPacHybrideGaz(scope) ||
	s.generateur.isPacHybrideFioul(scope) ||
	s.generateur.isGenerateurInconnu(scope);

const generateur = defineRule({
	titre: "Données calculées du générateur",
	evaluate: (
		{ get }: Context,
		scope: Scope,
	): {
		pn: number | NonApplicable;
		pdim: number | NonApplicable;
		paux: number | NonApplicable;
		qgen_rec: Totalise<ParMois<number>> | NonApplicable;
		dper: ParMois<number> | NonApplicable;
		combustion:
			| { rpn: number; rpint: number; qp0: number; pveil: number }
			| NonApplicable;
		rpn: number | NonApplicable;
		rpint: number | NonApplicable;
		qp0: number | NonApplicable;
		pveil: number | NonApplicable;
		tfonc30: number | NonApplicable;
		tfonc100: number | NonApplicable;
		scop: number | NonApplicable;
		cop: number | NonApplicable;
		eer: number | NonApplicable;
	} => ({
		pn: isChauffageOuEcs(scope) ? get("generateur . pn", scope) : NonApplicable,
		pdim: isChauffageOuEcs(scope)
			? get("generateur . pdim", scope)
			: NonApplicable,
		paux: isChauffageOuEcs(scope)
			? get("generateur . paux", scope)
			: NonApplicable,
		qgen_rec: isChauffageOuEcs(scope)
			? get("generateur . qgen rec", scope)
			: NonApplicable,
		dper: isChauffageOuEcs(scope)
			? get("generateur . dper", scope)
			: NonApplicable,
		combustion: isCombustion(scope)
			? get("generateur . combustion", scope)
			: NonApplicable,
		rpn: isCombustion(scope) ? get("generateur . rpn", scope) : NonApplicable,
		rpint: isChargeIntermediaire(scope)
			? get("generateur . rpint", scope)
			: NonApplicable,
		qp0: isCombustion(scope) ? get("generateur . qp0", scope) : NonApplicable,
		pveil: isCombustion(scope)
			? get("generateur . pveil", scope)
			: NonApplicable,
		tfonc30: isTemperatureFonctionnement(scope)
			? get("generateur . tfonc30", scope)
			: NonApplicable,
		tfonc100: isTemperatureFonctionnement(scope)
			? get("generateur . tfonc100", scope)
			: NonApplicable,
		scop:
			s.generateur.isPacGeothermique(scope) ||
			s.generateur.isPacAerothermique(scope)
				? get("generateur . scop", scope)
				: NonApplicable,
		cop:
			s.generateur.isPacGeothermique(scope) ||
			s.generateur.isChauffeEauThermodynamique(scope)
				? get("generateur . cop", scope)
				: NonApplicable,
		eer: s.generateur.isGenerateurRefroidissement(scope)
			? get("generateur . eer", scope)
			: NonApplicable,
	}),
});

const pn = defineRule({
	titre: "Puissance nominale",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2.4"] },
	evaluate: (
		{ get }: Context,
		scope: Scope<GenerateurChauffage | GenerateurEcs>,
	): number => {
		const rp = scope.position.generateur_collectif ? get("diagnostic . rp") : 1;

		if (!s.generateur.isReseauUrbain(scope) && scope.signaletique.pn)
			return scope.signaletique.pn * rp;

		const pdim = get("generateur . pdim", scope);
		const annee_installation = get("generateur . annee installation", scope);

		switch (true) {
			case s.generateur.isChaudiereGaz(scope):
			case s.generateur.isChaudiereFioul(scope):
			case s.generateur.isGenerateurInconnu(scope): {
				const chaudiere_murale_2006 = !s.generateur.isGenerateurInconnu(scope)
					? scope.type === s.generateur.TypeGenerateur.chaudiere_murale &&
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
	evaluate: (
		{ get }: Context,
		scope: Scope<GenerateurChauffage | GenerateurEcs>,
	): number => {
		if (s.generateur.isGenerateurChauffage(scope)) {
			const pch = get("chauffage . generateur . pch", scope);
			return get("generateur . mixte", scope) &&
				s.generateur.isGenerateurEcs(scope)
				? Math.max(pch, get("ecs . generateur . pecs", scope))
				: pch;
		} else {
			const pecs = get("ecs . generateur . pecs", scope);
			return get("generateur . mixte", scope) &&
				s.generateur.isGenerateurChauffage(scope)
				? Math.max(pecs, get("chauffage . generateur . pch", scope))
				: pecs;
		}
	},
});

const paux = defineRule({
	titre: "Puissance auxiliaire",
	unite: "W",
	source: { texte: "3CL-DPE 2021", sections: ["§15.1", "§17.3"] },
	evaluate: (
		{ get }: Context,
		scope: Scope<GenerateurChauffage | GenerateurEcs>,
	): number => {
		if (scope.position.generateur_multi_batiment) return 0;
		const pn = get("generateur . pn", scope);
		switch (true) {
			case s.generateur.isChaudiereBois(scope):
			case s.generateur.isPacHybrideBois(scope):
				return get("generateur . ventouse", scope)
					? 73.3 + 10.5 * (pn > 70 ? 70 : pn)
					: 0;
			case s.generateur.isChaudiereGaz(scope):
			case s.generateur.isChaudiereFioul(scope):
			case s.generateur.isPacHybrideGaz(scope):
			case s.generateur.isPacHybrideFioul(scope):
				return 20 + 1.6 * (pn > 400 ? 400 : pn);
			case s.generateur.isGenerateurAirChaudCombustion(scope):
				return 4 * (pn > 300 ? 300 : pn);
			case s.generateur.isRadiateurGaz(scope):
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
	evaluate: (
		{ get }: Context,
		scope: Scope<GenerateurChauffage | GenerateurEcs>,
	): Totalise<ParMois<number>> => {
		switch (true) {
			case s.generateur.isPacHybride(scope):
			case s.generateur.isChaudiereCombustion(scope):
			case s.generateur.isPoeleBouilleur(scope):
			case s.generateur.isChauffeEauGaz(scope):
			case s.generateur.isGenerateurInconnu(scope): {
				const qp0 = get("generateur . qp0", scope) * 1000;
				const cper = get("generateur . ventouse", scope) ? 0.75 : 0.5;
				const dper = get("generateur . dper", scope);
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
	evaluate: (
		{ get }: Context,
		scope: Scope<s.generateur.GenerateurChauffage | s.generateur.GenerateurEcs>,
	): ParMois<number> => {
		const nref = get("chauffage . nref");
		const bch_hp = get("chauffage . bch hp");
		const pn = get("generateur . pn", scope);
		return createParMois((m) => {
			if (get("generateur . mixte", scope))
				return Math.min(
					nref[m],
					(1.3 * bch_hp[m]) / (0.3 * pn) + nref[m] * (1790 / 8760),
				);
			return s.generateur.isGenerateurEcs(scope)
				? nref[m] * (1790 / 8760)
				: Math.min(nref[m], (1.3 * bch_hp[m]) / (0.3 * pn));
		});
	},
});

const combustion = defineRule({
	titre: "Valeurs forfaitaires de combustion",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2", "§14.1"] },
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/64" },
	],
	evaluate: (
		{ get }: Context,
		scope: Scope<
			| s.generateur.PacHybride
			| s.generateur.ChaudiereCombustion
			| s.generateur.PoeleBouilleur
			| s.generateur.ChauffeEauGaz
			| s.generateur.GenerateurInconnu
			| s.generateur.GenerateurAirChaudCombustion
			| s.generateur.RadiateurGaz
		>,
	): {
		rpn: number;
		rpint: number;
		qp0: number;
		pveil: number;
	} => {
		const pn = get("generateur . pn", scope);
		const annee_installation = get("generateur . annee installation", scope);

		switch (true) {
			case s.generateur.isChauffeEauGaz(scope): {
				const mode_combustion = get("generateur . mode combustion", scope);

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
					qp0: evalue(r.Qp0, { Pn: pn }),
					pveil: r.Pveilleuse ?? 0,
				};
			}

			case s.generateur.isRadiateurGaz(scope): {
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

			case s.generateur.isGenerateurAirChaudCombustion(scope): {
				const pveil = 0;
				const qp0 =
					pn <= 300
						? (pn * (1.75 - 0.55 * Math.log10(pn))) / 100
						: (300 * (1.75 - 0.55 * Math.log10(300))) / 100;

				if (annee_installation < 2006)
					return { rpn: 0.77, rpint: 0.74, qp0, pveil };

				switch (get("generateur . mode combustion", scope)) {
					case s.generateur.ModeCombustion.condensation:
						return { rpn: 0.9, rpint: 0.83, qp0, pveil };
					default:
						return { rpn: 0.84, rpint: 0.77, qp0, pveil };
				}
			}

			case s.generateur.isPacHybrideBois(scope):
			case s.generateur.isChaudiereBois(scope):
			case s.generateur.isPoeleBouilleur(scope):
			case s.generateur.isChaudiereCharbon(scope): {
				const r = tables["generateur . chaudiere bois"].get({
					energie: s.generateur.isPacHybrideBois(scope)
						? scope.bienergie
						: scope.energie,
					annee_installation,
					pn,
				});
				const data = { Pn: pn, logPn: Math.log10(pn) };
				return {
					rpn: evalue(String(r.Rpn), data),
					rpint: evalue(String(r.Rpint), data),
					qp0: evalue(String(r.Qp0), data),
					pveil: 0,
				};
			}
			case s.generateur.isPacHybrideGaz(scope):
			case s.generateur.isChaudiereGaz(scope): {
				const mode_combustion = get("generateur . mode combustion", scope);
				const ventouse = get("generateur . ventouse", scope);
				const E = ventouse ? 1.75 : 2.5;
				const F = ventouse ? -0.55 : -0.8;
				const r = tables["generateur . chaudiere gaz"].get({
					mode_combustion,
					annee_installation,
					pn,
				});

				const data = { Pn: pn, E, F, logPn: Math.log10(pn) };
				return {
					rpn: evalue(r.Rpn, data),
					rpint: evalue(r.Rpint, data),
					qp0: evalue(r.Qp0, data),
					pveil: r.Pveilleuse ?? 0,
				};
			}

			// Chaudières fioul / Pac hybride fioul / inconnu
			default: {
				const mode_combustion = get("generateur . mode combustion", scope);
				const ventouse = get("generateur . ventouse", scope);
				const E = ventouse ? 1.75 : 2.5;
				const F = ventouse ? -0.55 : -0.8;
				const r = tables["generateur . chaudiere fioul"].get({
					mode_combustion,
					annee_installation,
					pn,
				});

				const data = { Pn: pn, E, F, logPn: Math.log10(pn) };
				return {
					rpn: evalue(r.Rpn, data),
					rpint: evalue(r.Rpint, data),
					qp0: evalue(r.Qp0, data),
					pveil: r.Pveilleuse ?? 0,
				};
			}
		}
	},
});

const rpn = defineRule({
	titre: "Rendement à pleine charge",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2", "§14.1"] },
	evaluate: (
		{ get }: Context,
		scope: Scope<
			| s.generateur.PacHybride
			| s.generateur.ChaudiereCombustion
			| s.generateur.PoeleBouilleur
			| s.generateur.ChauffeEauGaz
			| s.generateur.RadiateurGaz
			| s.generateur.GenerateurAirChaudCombustion
			| s.generateur.GenerateurInconnu
		>,
	): number => {
		switch (true) {
			case s.generateur.isGenerateurInconnu(scope):
				return get("generateur . combustion", scope).rpn;
			default:
				return (
					scope.signaletique.rpn ?? get("generateur . combustion", scope).rpn
				);
		}
	},
});

const rpint = defineRule({
	titre: "Rendement à charge intermédiaire",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2"] },
	evaluate: (
		{ get }: Context,
		scope: Scope<
			| s.generateur.PacHybride
			| s.generateur.ChaudiereCombustion
			| s.generateur.PoeleBouilleur
			| s.generateur.GenerateurAirChaudCombustion
			| s.generateur.GenerateurInconnu
		>,
	): number => {
		switch (true) {
			case s.generateur.isGenerateurInconnu(scope):
				return get("generateur . combustion", scope).rpint;
			default:
				return (
					scope.signaletique.rpint ??
					get("generateur . combustion", scope).rpint
				);
		}
	},
});

const qp0 = defineRule({
	titre: "Pertes à l'arrêt",
	unite: "kW",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2", "§14.1"] },
	evaluate: (
		{ get }: Context,
		scope: Scope<
			| s.generateur.PacHybride
			| s.generateur.ChaudiereCombustion
			| s.generateur.PoeleBouilleur
			| s.generateur.ChauffeEauGaz
			| s.generateur.RadiateurGaz
			| s.generateur.GenerateurAirChaudCombustion
			| s.generateur.GenerateurInconnu
		>,
	): number => {
		switch (true) {
			case s.generateur.isGenerateurInconnu(scope):
				return get("generateur . combustion", scope).qp0;
			case s.generateur.isRadiateurGaz(scope):
				return get("generateur . combustion", scope).qp0;
			default:
				return (
					scope.signaletique.qp0 || get("generateur . combustion", scope).qp0
				);
		}
	},
});

const pveil = defineRule({
	titre: "Puissance de la veilleuse",
	unite: "W",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.2"] },
	evaluate: (
		{ get }: Context,
		scope: Scope<
			| s.generateur.PacHybride
			| s.generateur.ChaudiereCombustion
			| s.generateur.PoeleBouilleur
			| s.generateur.ChauffeEauGaz
			| s.generateur.GenerateurInconnu
			| s.generateur.GenerateurAirChaudCombustion
			| s.generateur.RadiateurGaz
		>,
	): number => {
		switch (true) {
			case s.generateur.isRadiateurGaz(scope):
			case s.generateur.isGenerateurAirChaudCombustion(scope):
				return 0;

			case s.generateur.isGenerateurInconnu(scope):
				return get("generateur . combustion", scope).pveil;

			default:
				return (
					scope.signaletique.pveilleuse ??
					get("generateur . combustion", scope).pveil
				);
		}
	},
});

const tfonc30 = defineRule({
	titre: "Température de fonctionnement à 30% de charge",
	unite: "°C",
	source: { texte: "3CL-DPE 2021", sections: ["§13.2.1"] },
	evaluate: (
		{ get, situation }: Context,
		scope: Scope<
			| s.generateur.ChaudiereGaz
			| s.generateur.ChaudiereFioul
			| s.generateur.PacHybrideGaz
			| s.generateur.PacHybrideFioul
			| s.generateur.GenerateurInconnu
		>,
	): number => {
		if (!s.generateur.isGenerateurInconnu(scope) && scope.signaletique.tfonc30)
			return scope.signaletique.tfonc30;

		const annee_installation = get("generateur . annee installation", scope);
		return Math.max(
			...situation.chauffage.installations
				.flatMap(({ systemes }) => systemes)
				.filter((item) => item.generateur.reference === scope.reference)
				.filter((item) => s.chauffage.systeme.isSystemeHydraulique(item))
				.flatMap(({ reseau }) =>
					reseau.emissions.map(({ emetteur }) => {
						return tables["generateur . tfonc30"].get({
							mode_combustion: get("generateur . mode combustion", scope),
							annee_installation_generateur: annee_installation,
							annee_installation_emetteur: get(
								"chauffage . emetteur . annee installation",
								emetteur,
							),
							temperature_distribution: get(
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
	evaluate: (
		{ get, situation }: Context,
		scope: Scope<
			| s.generateur.ChaudiereGaz
			| s.generateur.ChaudiereFioul
			| s.generateur.PacHybrideGaz
			| s.generateur.PacHybrideFioul
			| s.generateur.GenerateurInconnu
		>,
	): number => {
		if (!s.generateur.isGenerateurInconnu(scope) && scope.signaletique.tfonc100)
			return scope.signaletique.tfonc100;

		return Math.max(
			...situation.chauffage.installations
				.flatMap(({ systemes }) => systemes)
				.filter((item) => item.generateur.reference === scope.reference)
				.filter((item) => s.chauffage.systeme.isSystemeHydraulique(item))
				.flatMap(({ reseau }) =>
					reseau.emissions.map(({ emetteur }) => {
						const temperature_distribution = get(
							"chauffage . emetteur . temperature distribution",
							emetteur,
						);
						const annee_installation = get(
							"chauffage . emetteur . annee installation",
							emetteur,
						);
						switch (temperature_distribution) {
							case s.chauffage.emetteur.TemperatureDistribution.haute:
								return annee_installation < 1981 ? 80 : 70;
							case s.chauffage.emetteur.TemperatureDistribution.moyenne: {
								if (annee_installation < 1981) return 80;
								else if (annee_installation <= 2000) return 70;
								else return 60;
							}
							case s.chauffage.emetteur.TemperatureDistribution.basse:
								return annee_installation < 1981 ? 60 : 35;
						}
					}),
				),
		);
	},
});

const cop = defineRule({
	titre: "Coefficient de performance",
	source: { texte: "3CL-DPE 2021", sections: ["§14.2"] },
	evaluate: (
		{ get }: Context,
		scope: Scope<
			s.generateur.PacGeothermique | s.generateur.ChauffeEauThermodynamique
		>,
	): number => {
		if (scope.signaletique.cop) return scope.signaletique.cop;
		return tables["generateur . cop"].get({
			zone_climatique: get("climat . zone climatique"),
			type_pac: scope.type,
			annee_installation: get("generateur . annee installation", scope),
		});
	},
});

const scop = defineRule({
	titre: "Coefficient de performance énergétique saisonnier",
	source: { texte: "3CL-DPE 2021", sections: ["§12.4.2"] },
	evaluate: (
		{ get, situation }: Context,
		scope: Scope<s.generateur.PacGeothermique | s.generateur.PacAerothermique>,
	): number => {
		if (scope.signaletique.scop) return scope.signaletique.scop;
		const zone_climatique = get("climat . zone climatique");
		const annee_installation = get("generateur . annee installation", scope);
		switch (scope.type) {
			case s.generateur.TypeGenerateur.pac_air_air: {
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
						.filter((item) => s.chauffage.systeme.isSystemeHydraulique(item))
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

const eer = defineRule({
	titre: "Efficacité énergétique",
	source: { texte: "3CL-DPE 2021", sections: ["§10.3"] },
	evaluate: (
		{ get }: Context,
		scope: Scope<GenerateurRefroidissement>,
	): number => {
		if (!s.generateur.isReseauUrbain(scope) && scope.signaletique.seer)
			return scope.signaletique.seer * 0.95;

		const annee_installation = get("generateur . annee installation", scope);
		switch (get("climat . zone climatique")) {
			case ZoneClimatique.H3: {
				if (annee_installation < 2008) return 3.25;
				else if (annee_installation <= 2014) return 5.7 * 0.95;
				else return 7.5 * 0.95;
			}
			default: {
				if (annee_installation < 2008) return 3.6;
				else if (annee_installation <= 2014) return 6.5 * 0.95;
				else return 6.7 * 0.95;
			}
		}
	},
});

const generateur_mixte = defineRule({
	titre: "Générateur mixte",
	export: false,
	source: { texte: "3CL-DPE 2021", sections: ["§9.1.1"] },
	evaluate: (
		{ situation }: Context,
		scope: Scope<GenerateurChauffage | GenerateurEcs>,
	): boolean => {
		const installations = s.generateur.isGenerateurChauffage(scope)
			? situation.ecs.installations
			: situation.chauffage.installations;

		return installations.some(({ systemes }) =>
			systemes.some(
				({ generateur }) => generateur.reference === scope.reference,
			),
		);
	},
});

const annee_installation = defineRule({
	titre: "Année d'installation",
	export: false,
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	evaluate: ({ situation }: Context, scope: Scope): number =>
		scope.annee_installation ?? situation.batiment.annee_construction,
});

const energie = defineRule({
	titre: "Type d'énergie",
	export: false,
	source: { texte: "3CL-DPE 2021", sections: ["§17.2.1.1"] },
	evaluate: (
		{ get }: Context,
		scope: Scope<GenerateurChauffage | GenerateurEcs>,
	): s.generateur.EnergieGenerateur =>
		s.generateur.isGenerateurInconnu(scope) ? Energie.fioul : scope.energie,
});

const mode_combustion = defineRule({
	titre: "Mode de combustion",
	export: false,
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	evaluate: (
		ctx: Context,
		scope: Scope<
			| s.generateur.PacHybride
			| s.generateur.ChaudiereCombustion
			| s.generateur.PoeleBouilleur
			| s.generateur.GenerateurAirChaudCombustion
			| s.generateur.ChauffeEauGaz
			| s.generateur.GenerateurInconnu
		>,
	): s.generateur.ModeCombustion => {
		switch (true) {
			case s.generateur.isGenerateurInconnu(scope):
				return s.generateur.ModeCombustion.standard;
			default:
				return (
					scope.signaletique.mode_combustion ??
					s.generateur.ModeCombustion.standard
				);
		}
	},
});

const ventouse = defineRule({
	titre: "Présence d'une ventouse",
	export: false,
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	evaluate: (
		ctx: Context,
		scope: Scope<
			| s.generateur.PacHybride
			| s.generateur.ChaudiereCombustion
			| s.generateur.PoeleBouilleur
			| s.generateur.GenerateurInconnu
			| s.generateur.GenerateurAirChaudCombustion
			| s.generateur.ChauffeEauGaz
		>,
	): boolean => {
		switch (true) {
			case s.generateur.isGenerateurInconnu(scope):
				return false;
			default:
				return scope.signaletique.ventouse ?? false;
		}
	},
});

const regulation = defineRule({
	titre: "Présence d'une régulation",
	export: false,
	references: [
		{ issue: "https://github.com/Open-DPE/open-dpe-logement/issues/55" },
	],
	evaluate: (
		ctx: Context,
		scope: Scope<
			| s.generateur.PacHybride
			| s.generateur.ChaudiereCombustion
			| s.generateur.GenerateurInconnu
		>,
	): boolean => {
		switch (true) {
			case s.generateur.isGenerateurInconnu(scope):
				return false;
			default:
				return scope.signaletique.regulation ?? false;
		}
	},
});

export default {
	generateur: generateur,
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
	"generateur . tfonc30": tfonc30,
	"generateur . tfonc100": tfonc100,
	"generateur . scop": scop,
	"generateur . cop": cop,
	"generateur . eer": eer,
	"generateur . mixte": generateur_mixte,
	"generateur . annee installation": annee_installation,
	"generateur . energie": energie,
	"generateur . mode combustion": mode_combustion,
	"generateur . ventouse": ventouse,
	"generateur . regulation": regulation,
};
