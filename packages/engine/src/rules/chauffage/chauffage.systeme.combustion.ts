import { type Context } from "../../core.js";
import { ValeurNonApplicableError } from "../../errors.js";
import { NonApplicable, _kpcs, chauffage } from "../common.js";

import {
	estApplicable,
	minimum,
	somme,
	toutesCesConditions,
	uneDeCesConditions,
} from "../../mecanisms/index.js";

type Scope = {
	systeme: chauffage.systeme.Systeme;
	generateur: chauffage.generateur.Generateur;
	installation: chauffage.installation.Installation;
};

const TauxCharge = chauffage.systeme.TauxCharge;
type TauxCharge = chauffage.systeme.TauxCharge;
type ParTauxCharge<T> = chauffage.systeme.ParTauxCharge<T>;

function parTauxCharge<T>(fn: (x: TauxCharge) => T): ParTauxCharge<T> {
	const result: Partial<ParTauxCharge<T>> = {};
	for (const x of TauxCharge.options) result[x] = fn(x);
	return result as ParTauxCharge<T>;
}

function rg(ctx: Context, scope: Scope): number {
	const pmfou = ctx.get("chauffage . systeme . combustion . pmfou", scope);
	const pmcons = ctx.get("chauffage . systeme . combustion . pmcons", scope);
	const qp0 = ctx.get("chauffage . systeme . combustion . qp0", scope);
	const pveil = ctx.get("chauffage . systeme . combustion . pveil", scope);
	const kpcs = ctx.get("chauffage . systeme . combustion . kpcs", scope);
	return (pmfou / (pmcons + 0.45 * qp0 + pveil)) * kpcs;
}

function kpcs(ctx: Context, scope: Scope): number {
	return _kpcs(
		ctx.get("chauffage . generateur . bienergie", scope.generateur) ??
			ctx.get("chauffage . generateur . energie", scope.generateur),
	);
}

function pmcons(ctx: Context, scope: Scope): number {
	const pcons = ctx.get("chauffage . systeme . combustion . pcons", scope);
	return somme(...TauxCharge.options.map((t) => pcons[t]));
}

function pcons(ctx: Context, scope: Scope): ParTauxCharge<number> {
	const p = ctx.get("chauffage . systeme . combustion . p", scope);
	const pfou = ctx.get("chauffage . systeme . combustion . pfou", scope);
	const qp = ctx.get("chauffage . systeme . combustion . qp", scope);
	return parTauxCharge((x) => (p[x] ? pfou[x] * ((p[x] + qp[x]) / p[x]) : 0));
}

function pmfou(ctx: Context, scope: Scope): number {
	const pfou = ctx.get("chauffage . systeme . combustion . pfou", scope);
	return somme(...TauxCharge.options.map((t) => pfou[t]));
}

function pfou(ctx: Context, scope: Scope): ParTauxCharge<number> {
	const p = ctx.get("chauffage . systeme . combustion . p", scope);
	const coeff_pond_final = ctx.get(
		"chauffage . systeme . combustion . coeff pond final",
		scope,
	);
	return parTauxCharge((x) => p[x] * coeff_pond_final[x]);
}

function p(ctx: Context, scope: Scope): ParTauxCharge<number> {
	const tch_final = ctx.get(
		"chauffage . systeme . combustion . tch final",
		scope,
	);
	const pn = ctx.get("chauffage . systeme . combustion . pn", scope);
	return parTauxCharge((x) => tch_final[x] * pn);
}

function pn(ctx: Context, scope: Scope): number {
	const cascade = ctx.get("chauffage . systeme . cascade", scope);

	if (!estApplicable(cascade))
		return ctx.get("chauffage . generateur . pn", scope.generateur);

	if (ctx.get("chauffage . systeme . combustion . est gen 1", scope))
		return ctx.get("chauffage . cascade . pn 1", cascade);
	if (ctx.get("chauffage . systeme . combustion . est gen 2", scope))
		return ctx.get("chauffage . cascade . pn 2", cascade);
	return 0;
}

function rpn(ctx: Context, scope: Scope): number {
	const rpn = ctx.get("chauffage . generateur . rpn", scope.generateur);
	const kpcs = ctx.get("chauffage . systeme . combustion . kpcs", scope);
	if (!estApplicable(rpn)) throw new ValeurNonApplicableError(ctx, scope);
	return (rpn / kpcs) * 100;
}

function rpint(ctx: Context, scope: Scope): number {
	const rpint = ctx.get("chauffage . generateur . rpint", scope.generateur);
	const kpcs = ctx.get("chauffage . systeme . combustion . kpcs", scope);
	if (!estApplicable(rpint)) throw new ValeurNonApplicableError(ctx, scope);
	return (rpint / kpcs) * 100;
}

function pveil(ctx: Context, scope: Scope): number {
	const pveil = ctx.get(
		"chauffage . generateur . pveilleuse",
		scope.generateur,
	);
	const kpcs = ctx.get("chauffage . systeme . combustion . kpcs", scope);
	if (!estApplicable(pveil)) throw new ValeurNonApplicableError(ctx, scope);
	return (pveil / 1000) * kpcs;
}

function qp0(ctx: Context, scope: Scope): number {
	const qp0 = ctx.get("chauffage . generateur . qp0", scope.generateur);
	const kpcs = ctx.get("chauffage . systeme . combustion . kpcs", scope);
	if (!estApplicable(qp0)) throw new ValeurNonApplicableError(ctx, scope);
	return qp0 * kpcs;
}

function qp30(ctx: Context, scope: Scope): number | NonApplicable {
	const categorie = ctx.get(
		"chauffage . generateur . categorie",
		scope.generateur,
	);
	const energie = ctx.get("chauffage . generateur . energie", scope.generateur);
	const bienergie = ctx.get(
		"chauffage . generateur . bienergie",
		scope.generateur,
	);
	const applicable = toutesCesConditions(
		uneDeCesConditions(
			categorie === CategorieGenerateurChauffage.chaudiere_combustion,
			categorie === CategorieGenerateurChauffage.pac_hybride,
		),
		uneDeCesConditions(
			bienergie === chauffage.generateur.EnergieChauffage.enum.gaz_naturel,
			bienergie === chauffage.generateur.EnergieChauffage.enum.gpl,
			bienergie === chauffage.generateur.EnergieChauffage.enum.fioul,
			energie === chauffage.generateur.EnergieChauffage.enum.gaz_naturel,
			energie === chauffage.generateur.EnergieChauffage.enum.gpl,
			energie === chauffage.generateur.EnergieChauffage.enum.fioul,
		),
	);

	if (!applicable) return NonApplicable;

	const pn = ctx.get("chauffage . systeme . combustion . pn", scope);
	const rpint = ctx.get("chauffage . systeme . combustion . rpint", scope);
	const tfonc = ctx.get("chauffage . generateur . regulation", scope.generateur)
		? ctx.get("chauffage . generateur . tfonc30", scope.generateur)
		: ctx.get("chauffage . generateur . tfonc100", scope.generateur);

	if (!estApplicable(tfonc)) throw new ValeurNonApplicableError(ctx, scope);

	switch (
		ctx.get("chauffage . generateur . mode combustion", scope.generateur)
	) {
		case chauffage.generateur.ModeCombustion.enum.standard:
			return (
				0.3 *
				pn *
				((100 - (rpint + 0.1 * (50 - tfonc))) / (rpint + 0.1 * (50 - tfonc)))
			);
		case chauffage.generateur.ModeCombustion.enum.basse_temperature:
			return (
				0.3 *
				pn *
				((100 - (rpint + 0.1 * (40 - tfonc))) / (rpint + 0.1 * (40 - tfonc)))
			);
		case chauffage.generateur.ModeCombustion.enum.condensation:
			return (
				0.3 *
				pn *
				((100 - (rpint + 0.2 * (33 - tfonc))) / (rpint + 0.2 * (33 - tfonc)))
			);
	}
}

function qp50(ctx: Context, scope: Scope): number | NonApplicable {
	const categorie = ctx.get(
		"chauffage . generateur . categorie",
		scope.generateur,
	);
	const bienergie = ctx.get(
		"chauffage . generateur . bienergie",
		scope.generateur,
	);
	const applicable = uneDeCesConditions(
		categorie === CategorieGenerateurChauffage.chaudiere_bois,
		categorie === CategorieGenerateurChauffage.poele_bouilleur,
		categorie === CategorieGenerateurChauffage.generateur_air_chaud_combustion,
		toutesCesConditions(
			categorie === CategorieGenerateurChauffage.pac_hybride,
			uneDeCesConditions(
				bienergie === chauffage.generateur.EnergieChauffage.enum.bois_buche,
				bienergie === chauffage.generateur.EnergieChauffage.enum.bois_granule,
				bienergie === chauffage.generateur.EnergieChauffage.enum.bois_plaquette,
			),
		),
	);

	if (!applicable) return NonApplicable;

	const pn = ctx.get("chauffage . systeme . combustion . pn", scope);
	const rpint = ctx.get("chauffage . systeme . combustion . rpint", scope);
	return 0.5 * pn * ((100 - rpint) / rpint);
}

function qp100(ctx: Context, scope: Scope): number | NonApplicable {
	const pn = ctx.get("chauffage . systeme . combustion . pn", scope);
	const rpn = ctx.get("chauffage . systeme . combustion . rpn", scope);
	const qp30 = ctx.get("chauffage . systeme . combustion . qp30", scope);
	const qp50 = ctx.get("chauffage . systeme . combustion . qp50", scope);

	if (estApplicable(qp30)) {
		const tfonc100 = ctx.get(
			"chauffage . generateur . tfonc100",
			scope.generateur,
		);
		if (!estApplicable(tfonc100))
			throw new ValeurNonApplicableError(ctx, scope);

		return (
			pn *
			((100 - (rpn + 0.1 * (70 - tfonc100))) / (rpn + 0.1 * (70 - tfonc100)))
		);
	}

	if (estApplicable(qp50)) return pn * ((100 - rpn) / rpn);

	return NonApplicable;
}

function qp(ctx: Context, scope: Scope): ParTauxCharge<number> {
	const qp_chaudiere = ctx.get(
		"chauffage . systeme . combustion . qp . chaudiere",
		scope,
	);
	const qp_radiateur_gaz = ctx.get(
		"chauffage . systeme . combustion . qp . radiateur gaz",
		scope,
	);
	const qp_autres = ctx.get(
		"chauffage . systeme . combustion . qp . autres",
		scope,
	);

	if (estApplicable(qp_chaudiere)) return qp_chaudiere;
	if (estApplicable(qp_radiateur_gaz)) return qp_radiateur_gaz;
	if (estApplicable(qp_autres)) return qp_autres;
	throw new ValeurNonApplicableError(ctx, scope);
}

function qp_chaudiere(
	ctx: Context,
	scope: Scope,
): ParTauxCharge<number> | NonApplicable {
	const qp30 = ctx.get("chauffage . systeme . combustion . qp30", scope);
	const qp100 = ctx.get("chauffage . systeme . combustion . qp100", scope);
	if (!estApplicable(qp30) || !estApplicable(qp100)) return NonApplicable;

	const qp0 = ctx.get("chauffage . systeme . combustion . qp0", scope);
	const tch = ctx.get("chauffage . systeme . combustion . tch final", scope);

	return parTauxCharge((x) => {
		switch (
			ctx.get("chauffage . generateur . mode combustion", scope.generateur)
		) {
			case chauffage.generateur.ModeCombustion.enum.standard: {
				return tch[x] < 30
					? ((qp30 - 0.15 * qp0) * tch[x]) / 0.3 + 0.15 * qp0
					: ((qp100 - qp30) * tch[x]) / 0.7 +
							qp30 -
							((qp100 - qp30) * 0.3) / 0.7;
			}
			case chauffage.generateur.ModeCombustion.enum.basse_temperature:
			case chauffage.generateur.ModeCombustion.enum.condensation: {
				const qp15 = qp30 / 2;
				if (tch[x] < 15) {
					return ((qp15 - 0.15 * qp0) * tch[x]) / 0.15 + 0.15 * qp0;
				} else if (tch[x] < 30) {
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

function qp_radiateur_gaz(
	ctx: Context,
	scope: Scope,
): ParTauxCharge<number> | NonApplicable {
	const applicable =
		ctx.get("chauffage . generateur . categorie", scope.generateur) ===
		CategorieGenerateurChauffage.radiateur_gaz;

	if (!applicable) return NonApplicable;

	const tch = ctx.get("chauffage . systeme . combustion . tch final", scope);
	const pn = ctx.get("chauffage . systeme . combustion . pn", scope);
	const rpn = ctx.get("chauffage . systeme . combustion . rpn", scope);
	return parTauxCharge((x) => 1.04 * ((100 - rpn) / rpn) * pn * tch[x]);
}

function qp_autres(
	ctx: Context,
	scope: Scope,
): ParTauxCharge<number> | NonApplicable {
	const qp50 = ctx.get("chauffage . systeme . combustion . qp50", scope);
	const qp100 = ctx.get("chauffage . systeme . combustion . qp100", scope);

	if (!estApplicable(qp50) || !estApplicable(qp100)) return NonApplicable;

	const qp0 = ctx.get("chauffage . systeme . combustion . qp0", scope);
	const tch = ctx.get("chauffage . systeme . combustion . tch final", scope);
	return parTauxCharge((x) => {
		return tch[x] < 50
			? ((qp50 - 0.15 * qp0) * tch[x]) / 0.5 + 0.15 * qp0
			: ((qp100 - qp50) * tch[x]) / 0.5 + 2 * qp50 - qp100;
	});
}

function coeff_pond(ctx: Context, scope: Scope): ParTauxCharge<number> {
	return {
		[TauxCharge.enum["5"]]: 0.1,
		[TauxCharge.enum["15"]]: 0.25,
		[TauxCharge.enum["25"]]: 0.2,
		[TauxCharge.enum["35"]]: 0.15,
		[TauxCharge.enum["45"]]: 0.1,
		[TauxCharge.enum["55"]]: 0.1,
		[TauxCharge.enum["65"]]: 0.05,
		[TauxCharge.enum["75"]]: 0.025,
		[TauxCharge.enum["85"]]: 0.025,
		[TauxCharge.enum["95"]]: 0,
	};
}

function coeff_pond_dim(ctx: Context, scope: Scope): ParTauxCharge<number> {
	return ctx.get("chauffage . systeme . combustion . coeff pond", scope);
}

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/51
 */
function coeff_pond_final(ctx: Context, scope: Scope): ParTauxCharge<number> {
	const cascade = ctx.get("chauffage . systeme . cascade", scope);
	const coeff_pond_dim = ctx.get(
		"chauffage . systeme . combustion . coeff pond dim",
		scope,
	);

	if (!estApplicable(cascade)) return coeff_pond_dim;

	const ctch = ctx.get("chauffage . systeme . combustion . ctch", scope);
	const ctch_total = ctx.get(
		"chauffage . systeme . combustion . ctch total",
		scope,
	);
	const tch_dim = ctx.get("chauffage . systeme . combustion . tch dim", scope);
	return parTauxCharge((x) =>
		ctch_total > 0
			? ((ctch[x] / tch_dim[x]) * coeff_pond_dim[x]) / ctch_total
			: 0,
	);
}

function tch(ctx: Context, scope: Scope): ParTauxCharge<number> {
	return parTauxCharge((x) => x / 100);
}

function tch_dim(ctx: Context, scope: Scope): ParTauxCharge<number> {
	const tch = ctx.get("chauffage . systeme . combustion . tch", scope);
	const cdimref = ctx.get("chauffage . systeme . combustion . cdimref", scope);
	return estApplicable(cdimref)
		? parTauxCharge((x) => (x === 95 ? tch[x] : minimum(tch[x] / cdimref, 1)))
		: parTauxCharge((x) => tch[x]);
}

function tch_final(ctx: Context, scope: Scope): ParTauxCharge<number> {
	const cascade = ctx.get("chauffage . systeme . cascade", scope);
	const tch_dim = ctx.get("chauffage . systeme . combustion . tch dim", scope);
	const ctch = ctx.get("chauffage . systeme . combustion . ctch", scope);
	const prel = ctx.get("chauffage . systeme . combustion . prel", scope);
	return parTauxCharge((x) =>
		cascade ? minimum(1, ctch[x] / prel) : tch_dim[x],
	);
}

function cdimref(ctx: Context, scope: Scope): number | NonApplicable {
	const { installation } = scope;
	const systemes = ctx
		.get("chauffage . installation . systemes . combustion", installation)
		.filter((s) => null === ctx.get("chauffage . systeme . cascade", s));

	if (!systemes.length) return NonApplicable;

	const pn = somme(
		...systemes.map((s) => ctx.get("chauffage . systeme . combustion . pn", s)),
	);
	const gv = ctx.get("enveloppe . gv");
	const tcons = ctx.get("chauffage . tcons");
	const tbase = ctx.get("climat . tbase");
	return (1000 * pn) / (gv * (tcons - tbase));
}

function ctch_total(ctx: Context, scope: Scope): number {
	const ctch = ctx.get("chauffage . systeme . combustion . ctch", scope);
	const coeff_pond_dim = ctx.get(
		"chauffage . systeme . combustion . coeff pond dim",
		scope,
	);
	const tch_dim = ctx.get("chauffage . systeme . combustion . tch dim", scope);
	return TauxCharge.options.reduce(
		(s, x) => s + (ctch[x] / tch_dim[x]) * coeff_pond_dim[x],
		0,
	);
}

function ctch(ctx: Context, scope: Scope): ParTauxCharge<number> {
	if (ctx.get("chauffage . systeme . combustion . est gen 1", scope))
		return ctx.get("chauffage . systeme . combustion . ctch 1", scope);
	if (ctx.get("chauffage . systeme . combustion . est gen 2", scope))
		return ctx.get("chauffage . systeme . combustion . ctch 2", scope);
	return parTauxCharge(() => 1);
}

function ctch_1(ctx: Context, scope: Scope): ParTauxCharge<number> {
	const cascade = ctx.get("chauffage . systeme . cascade", scope);
	if (!estApplicable(cascade)) return parTauxCharge(() => 1);
	const tch_dim = ctx.get("chauffage . systeme . combustion . tch dim", scope);
	const prel = ctx.get("chauffage . cascade . prel 1", cascade);
	return ctx.get("chauffage . cascade . priorite", cascade)
		? parTauxCharge((x) => minimum(prel, tch_dim[x]))
		: parTauxCharge((x) => prel * tch_dim[x]);
}

function ctch_2(ctx: Context, scope: Scope): ParTauxCharge<number> {
	const cascade = ctx.get("chauffage . systeme . cascade", scope);
	const ctch = ctx.get("chauffage . systeme . combustion . ctch 1", scope);
	if (!estApplicable(cascade)) return parTauxCharge(() => 1);
	const tch_dim = ctx.get("chauffage . systeme . combustion . tch dim", scope);
	const prel = ctx.get("chauffage . cascade . prel 2", cascade);
	return ctx.get("chauffage . cascade . priorite", cascade)
		? parTauxCharge((x) => minimum(prel, tch_dim[x] - ctch[x]))
		: parTauxCharge((x) => prel * tch_dim[x]);
}

function prel(ctx: Context, scope: Scope): number {
	const cascade = ctx.get("chauffage . systeme . cascade", scope);
	if (!estApplicable(cascade)) return 1;
	if (ctx.get("chauffage . systeme . combustion . est gen 1", scope))
		return ctx.get("chauffage . cascade . prel 1", cascade);
	if (ctx.get("chauffage . systeme . combustion . est gen 2", scope))
		return ctx.get("chauffage . cascade . prel 2", cascade);
	return 0;
}

function est_gen_1(ctx: Context, scope: Scope): boolean {
	const cascade = ctx.get("chauffage . systeme . cascade", scope);
	return estApplicable(cascade)
		? ctx.get("chauffage . cascade . generateur 1", cascade) ===
				scope.generateur
		: false;
}

function est_gen_2(ctx: Context, scope: Scope): boolean {
	const cascade = ctx.get("chauffage . systeme . cascade", scope);
	return estApplicable(cascade)
		? ctx.get("chauffage . cascade . generateur 2", cascade) ===
				scope.generateur
		: false;
}

export default {
	"chauffage . systeme . combustion . rg": rg,
	"chauffage . systeme . combustion . kpcs": kpcs,
	"chauffage . systeme . combustion . pmfou": pmfou,
	"chauffage . systeme . combustion . pfou": pfou,
	"chauffage . systeme . combustion . pmcons": pmcons,
	"chauffage . systeme . combustion . pcons": pcons,
	"chauffage . systeme . combustion . p": p,
	"chauffage . systeme . combustion . pn": pn,
	"chauffage . systeme . combustion . rpn": rpn,
	"chauffage . systeme . combustion . rpint": rpint,
	"chauffage . systeme . combustion . pveil": pveil,
	"chauffage . systeme . combustion . qp0": qp0,
	"chauffage . systeme . combustion . qp30": qp30,
	"chauffage . systeme . combustion . qp50": qp50,
	"chauffage . systeme . combustion . qp100": qp100,
	"chauffage . systeme . combustion . qp": qp,
	"chauffage . systeme . combustion . qp . chaudiere": qp_chaudiere,
	"chauffage . systeme . combustion . qp . radiateur gaz": qp_radiateur_gaz,
	"chauffage . systeme . combustion . qp . autres": qp_autres,
	"chauffage . systeme . combustion . coeff pond": coeff_pond,
	"chauffage . systeme . combustion . coeff pond dim": coeff_pond_dim,
	"chauffage . systeme . combustion . coeff pond final": coeff_pond_final,
	"chauffage . systeme . combustion . tch": tch,
	"chauffage . systeme . combustion . tch dim": tch_dim,
	"chauffage . systeme . combustion . tch final": tch_final,
	"chauffage . systeme . combustion . cdimref": cdimref,
	"chauffage . systeme . combustion . ctch": ctch,
	"chauffage . systeme . combustion . ctch total": ctch_total,
	"chauffage . systeme . combustion . ctch 1": ctch_1,
	"chauffage . systeme . combustion . ctch 2": ctch_2,
	"chauffage . systeme . combustion . prel": prel,
	"chauffage . systeme . combustion . est gen 1": est_gen_1,
	"chauffage . systeme . combustion . est gen 2": est_gen_2,
};
