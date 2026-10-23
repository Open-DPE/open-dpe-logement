import { type Context } from "../../core.js";

import {
	common,
	production,
	refroidissement,
	_consommation,
} from "../common.js";

type Scope = {
	generateur: refroidissement.generateur.Generateur;
	installation: refroidissement.installation.Installation;
};

function consommations(ctx: Context, scope: Scope): Array<common.Consommation> {
	return [
		_consommation(ctx, {
			usage: common.Usage.enum.refroidissement,
			usage_enr: production.Usage.enum.refroidissement,
			cef: ctx.get("refroidissement . systeme . cfr", scope),
			energie: ctx.get(
				"refroidissement . generateur . energie",
				scope.generateur,
			),
			reseau: ctx.get(
				"refroidissement . generateur . reseau froid",
				scope.generateur,
			),
		}),
		_consommation(ctx, {
			usage: common.Usage.enum.auxiliaires,
			usage_enr: production.Usage.enum.auxiliaires_distribution,
			cef: ctx.get("refroidissement . systeme . caux . dist", scope),
			energie: common.Energie.enum.electricite,
		}),
	];
}

function cfr(ctx: Context, scope: Scope): number {
	const bfr = ctx.get(
		"refroidissement . installation . bfr",
		scope.installation,
	);
	const eer = ctx.get("refroidissement . generateur . eer", scope.generateur);
	const rdim = ctx.get("refroidissement . systeme . rdim", scope);
	const ratio_couverture = ctx.get("refroidissement . ratio couverture");
	return 0.9 * (bfr / eer) * rdim * ratio_couverture;
}

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/38
 */
function caux(ctx: Context, scope: Scope): number {
	return 0;
}

function caux_dist(ctx: Context, scope: Scope): number {
	return 0;
}

function rdim(ctx: Context, scope: Scope): number {
	const n = ctx.get(
		"refroidissement . installation . systemes",
		scope.installation,
	).length;
	return n ? 1 / n : 0;
}

export default {
	"refroidissement . systeme . consommations": consommations,
	"refroidissement . systeme . cfr": cfr,
	"refroidissement . systeme . caux": caux,
	"refroidissement . systeme . caux . dist": caux_dist,
	"refroidissement . systeme . rdim": rdim,
};
