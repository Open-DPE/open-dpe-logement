import { type Context } from "../../core.js";
import * as guards from "./ecs.generateur.types.js";

import {
	type ParMois,
	_consommation,
	common,
	ecs,
	production,
} from "../common.js";

import {
	maximum,
	pourChaqueMois,
	produit,
	sommeDeChaqueMois,
	sommePourChaqueMois,
} from "../../mecanisms/index.js";

type Scope = {
	systeme: ecs.systeme.Systeme;
	generateur: ecs.generateur.Generateur;
	installation: ecs.installation.Installation;
};

function consommations(ctx: Context, scope: Scope): Array<common.Consommation> {
	return [
		_consommation(ctx, {
			usage: common.Usage.enum.ecs,
			usage_enr: production.Usage.enum.ecs,
			cef: ctx.get("ecs . systeme . cecs", scope),
			energie: ctx.get("ecs . generateur . energie", scope.generateur),
			reseau: ctx.get("ecs . generateur . reseau chaleur", scope.generateur),
		}),
		_consommation(ctx, {
			usage: common.Usage.enum.auxiliaires,
			usage_enr: production.Usage.enum.auxiliaires_distribution,
			cef: ctx.get("ecs . systeme . caux . dist", scope),
			energie: common.Energie.enum.electricite,
		}),
		_consommation(ctx, {
			usage: common.Usage.enum.auxiliaires,
			usage_enr: production.Usage.enum.ecs,
			cef: ctx.get("ecs . systeme . caux . gen", scope),
			energie: common.Energie.enum.electricite,
		}),
	];
}

function cecs(ctx: Context, scope: Scope): number {
	const fecs = ctx.get("ecs . installation . fecs", scope.installation);
	const rdim = ctx.get("ecs . systeme . rdim", scope);
	const iecs = ctx.get("ecs . systeme . iecs", scope);
	const becs = ctx.get("ecs . installation . becs", scope.installation);
	return becs * (1 - fecs) * iecs * rdim;
}

function caux(ctx: Context, scope: Scope): number {
	const caux_gen = ctx.get("ecs . systeme . caux . gen", scope);
	const caux_dist = ctx.get("ecs . systeme . caux . dist", scope);
	return caux_gen + caux_dist;
}

function caux_gen(ctx: Context, scope: Scope): number {
	const pn = ctx.get("ecs . generateur . pn", scope.generateur);
	const paux = ctx.get("ecs . generateur . paux", scope.generateur) / 1000;
	const rdim = ctx.get("ecs . systeme . rdim", scope);
	const becs = ctx.get("ecs . installation . becs", scope.installation);
	return (paux * becs * rdim) / pn;
}

function caux_dist(ctx: Context, scope: Scope): number {
	if (!ctx.get("ecs . generateur . collectif", scope.generateur)) return 0;
	const qcirb = ctx.get("ecs . systeme . qcirb", scope);
	const qtrac = ctx.get("ecs . systeme . qtrac", scope);
	return (qcirb + qtrac) / 1000;
}

function rdim(ctx: Context, scope: Scope): number {
	const systemes = ctx.get("ecs . installation . systemes", scope.installation);
	const n = systemes.length;
	return n ? 1 / n : 0;
}

function qgw(ctx: Context, scope: Scope): number {
	const vs = ctx.get("ecs . systeme . vs", scope);
	if (vs === 0) return 0;
	switch (ctx.get("ecs . generateur . energie", scope.generateur)) {
		case ecs.generateur.EnergieEcs.enum.electricite: {
			const cr = ctx.get("ecs . generateur . cr", scope.generateur);
			return 8592 * (45 / 24) * vs * cr;
		}
		default:
			return 67662 * vs ** 0.55;
	}
}

function qgw_rec(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(ctx.get("ecs . systeme . qgw rec . j", scope));
}

function qgw_rec_j(ctx: Context, scope: Scope): ParMois<number> {
	const nref = ctx.get("chauffage . nref");
	const qgw = ctx.get("ecs . systeme . qgw", scope);
	return pourChaqueMois((m) =>
		ctx.get("ecs . systeme . stockage volume chauffe", scope)
			? 0.48 * nref[m] * (qgw / 8760)
			: 0,
	);
}

function qdw(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(ctx.get("ecs . systeme . qdw . j", scope));
}

function qdw_j(ctx: Context, scope: Scope): ParMois<number> {
	return sommePourChaqueMois(
		ctx.get("ecs . systeme . qdw ind vc . j", scope),
		ctx.get("ecs . systeme . qdw col vc . j", scope),
		ctx.get("ecs . systeme . qdw col hvc . j", scope),
	);
}

function qdw_ind_vc(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(ctx.get("ecs . systeme . qdw ind vc . j", scope));
}

function qdw_ind_vc_j(ctx: Context, scope: Scope): ParMois<number> {
	const becs = ctx.get("ecs . installation . becs . j", scope.installation);
	const sh = ctx.get("ecs . installation . surface", scope.installation);
	const rdim = ctx.get("ecs . systeme . rdim", scope);
	const lvc = 0.2 * sh * rdim;
	return pourChaqueMois((m) => ((0.5 * lvc) / sh) * (becs[m] * 1000));
}

function qdw_col_vc(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(ctx.get("ecs . systeme . qdw col vc . j", scope));
}

function qdw_col_vc_j(ctx: Context, scope: Scope): ParMois<number> {
	const becs = ctx.get("ecs . installation . becs . j", scope.installation);
	const rdim = ctx.get("ecs . systeme . rdim", scope);
	return ctx.get("ecs . generateur . collectif", scope.generateur)
		? pourChaqueMois((m) => becs[m] * 1000 * 0.112 * rdim)
		: pourChaqueMois(() => 0);
}

function qdw_col_hvc(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(ctx.get("ecs . systeme . qdw col hvc . j", scope));
}

function qdw_col_hvc_j(ctx: Context, scope: Scope): ParMois<number> {
	const becs = ctx.get("ecs . installation . becs . j", scope.installation);
	const rdim = ctx.get("ecs . systeme . rdim", scope);
	return ctx.get("ecs . generateur . collectif", scope.generateur)
		? pourChaqueMois((m) => becs[m] * 1000 * 0.028 * rdim)
		: pourChaqueMois(() => 0);
}

function qcirb(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(ctx.get("ecs . systeme . qcirb . j", scope));
}

function qcirb_j(ctx: Context, scope: Scope): ParMois<number> {
	switch (ctx.get("ecs . systeme . bouclage reseau", scope)) {
		case ecs.systeme.BouclageReseau.enum.non_boucle:
		case ecs.systeme.BouclageReseau.enum.trace:
			return pourChaqueMois((m) => 0);
	}

	const sh = ctx.get("ecs . installation . surface", scope.installation);
	const Qdw = ctx.get("ecs . systeme . qdw . j", scope);
	const niveaux = ctx.get("ecs . systeme . niveaux reseau", scope);
	const nj = ctx.get("climat . nj . j");
	const lb = Math.sqrt(sh / niveaux) + 6 * (niveaux - 0.5);
	const delta_pb = 0.2 * lb + 10;
	return pourChaqueMois((m) => {
		const nh = nj[m] * 24;
		const nh_puisage = nj[m] * 5;
		const qdw = Qdw[m] / (5.815 * nh_puisage);
		const phyd = (qdw * delta_pb) / 3.6;
		const eff_circb = phyd ** 0.324 / 15.3;
		const pcircb = Math.max(20, phyd / eff_circb);
		const ratio_proratisation = ctx.get("batiment . ratio proratisation");
		return nh_puisage * pcircb + (nh - nh_puisage) * 20 * ratio_proratisation;
	});
}

function qtrac(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(ctx.get("ecs . systeme . qtrac . j", scope));
}

function qtrac_j(ctx: Context, scope: Scope): ParMois<number> {
	switch (ctx.get("ecs . systeme . bouclage reseau", scope)) {
		case ecs.systeme.BouclageReseau.enum.non_boucle:
		case ecs.systeme.BouclageReseau.enum.boucle:
			return pourChaqueMois((m) => 0);
		case ecs.systeme.BouclageReseau.enum.trace: {
			const becs = ctx.get("ecs . installation . becs", scope.installation);
			const rdim = ctx.get("ecs . systeme . rdim", scope);
			return pourChaqueMois((m) => becs * 1000 * 0.14 * rdim);
		}
	}
}

function iecs(ctx: Context, scope: Scope): number {
	const r = produit(
		ctx.get("ecs . systeme . rd", scope),
		ctx.get("ecs . systeme . rg", scope),
		ctx.get("ecs . systeme . rs", scope),
		ctx.get("ecs . systeme . rgs", scope),
	);
	return 1 / r;
}

function rd(ctx: Context, scope: Scope): number {
	const alimentation_contigue = ctx.get(
		"ecs . systeme . alimentation contigue",
		scope,
	);
	const production_volume_habitable = ctx.get(
		"ecs . generateur . volume chauffe",
		scope.generateur,
	);

	if (ctx.get("ecs . generateur . collectif", scope.generateur)) {
		return production_volume_habitable
			? alimentation_contigue
				? 0.93
				: 0.87
			: 0.83;
	} else {
		if (!ctx.get("ecs . systeme . isolation reseau", scope))
			return alimentation_contigue ? 0.28 : 0.26;

		switch (ctx.get("ecs . systeme . bouclage reseau", scope)) {
			case ecs.systeme.BouclageReseau.enum.trace:
				return 0.83;
			default:
				return alimentation_contigue ? 0.55 : 0.52;
		}
	}
}

function rg(ctx: Context, scope: Scope): number {
	const { generateur, installation } = scope;

	if (guards.estChaudiereElectrique(generateur)) return 0.97;

	if (guards.estChauffeEauElectrique(generateur)) return 1;

	const vs = ctx.get("ecs . generateur . vs", generateur);
	if (guards.estChauffeEauCombustion(generateur) && vs) {
		const becs = ctx.get("ecs . installation . becs", installation) * 1000;
		const rpn = ctx.get("ecs . generateur . rpn", generateur);
		const qp0 = ctx.get("ecs . generateur . qp0", generateur) * 1000;
		const pveil = ctx.get("ecs . generateur . pveilleuse", generateur);
		return 1 / (1 / rpn + 1790 * (qp0 / becs) + 6970 * (pveil / becs));
	}
	return 1;
}

function rs(ctx: Context, scope: Scope): number {
	const { generateur, installation } = scope;

	if (
		!guards.estChaudiereElectrique(generateur) &&
		!guards.estChauffeEauElectrique(generateur)
	)
		return 1;

	const label = ctx.get("ecs . generateur . label", generateur);
	const qgw = ctx.get("ecs . generateur . qgw", generateur);
	const ballon_vertical = ctx.get(
		"ecs . generateur . ballon vertical",
		generateur,
	);
	const rd = ctx.get("ecs . systeme . rd", scope);
	const becs = ctx.get("ecs . installation . becs", installation) * 1000;

	return ballon_vertical && label === ecs.generateur.Label.enum.ne_performance_c
		? 1.08 / (1 + (qgw * rd) / becs)
		: 1 / (1 + (qgw * rd) / becs);
}

function rgs(ctx: Context, scope: Scope): number {
	const { generateur, installation } = scope;
	switch (true) {
		case guards.estReseauChaleur(generateur):
		case ctx.get("ecs . generateur . multi batiment", generateur):
			return ctx.get("ecs . systeme . isolation reseau", scope) ? 0.9 : 0.75;

		case guards.estChaudiereCombustion(generateur):
		case guards.estPoeleBouilleur(generateur):
		case guards.estPacHybride(generateur): {
			const becs = ctx.get("ecs . installation . becs", installation) * 1000;
			const qgw = ctx.get("ecs . generateur . qgw", generateur);
			const rpn = ctx.get("ecs . generateur . rpn", generateur);
			const qp0 = ctx.get("ecs . generateur . qp0", generateur) * 1000;
			const pveil = ctx.get("ecs . generateur . pveilleuse", generateur);
			return (
				1 /
				(1 / rpn + (1790 * qp0 + qgw) / becs + 6970 * ((0.5 * pveil) / becs))
			);
		}

		case guards.estChauffeEauCombustion(generateur): {
			const vs = ctx.get("ecs . generateur . vs", generateur);
			if (vs === 0) return 1;
			const becs = ctx.get("ecs . installation . becs", installation) * 1000;
			const qgw = ctx.get("ecs . generateur . qgw", generateur);
			const rpn = ctx.get("ecs . generateur . rpn", generateur);
			const qp0 = ctx.get("ecs . generateur . qp0", generateur) * 1000;
			const pveil = ctx.get("ecs . generateur . pveilleuse", generateur);
			return 1 / (1 / rpn + (8592 * qp0 + qgw) / becs + 6970 * (pveil / becs));
		}
		case guards.estChauffeEauThermodynamique(generateur):
		case guards.estPacClassique(generateur):
			return ctx.get("ecs . generateur . cop", generateur);

		default:
			return 1;
	}
}

function bouclage_reseau(
	ctx: Context,
	scope: Scope,
): ecs.systeme.BouclageReseau {
	return (
		scope.systeme.reseau.bouclage ?? ecs.systeme.BouclageReseau.enum.non_boucle
	);
}

function isolation_reseau(ctx: Context, scope: Scope): boolean {
	return scope.systeme.reseau.isolation ?? false;
}

function niveaux_reseau(ctx: Context, scope: Scope): number {
	return maximum(scope.systeme.reseau.niveaux_desservis, 1);
}

function alimentation_contigue(ctx: Context, scope: Scope): boolean {
	return scope.systeme.reseau.alimentation_contigue;
}

function vs(ctx: Context, scope: Scope): number {
	return scope.systeme.stockage?.volume ?? 0;
}

function stockage_volume_chauffe(ctx: Context, scope: Scope): boolean {
	return scope.systeme.stockage?.volume_chauffe || false;
}

export default {
	"ecs . systeme . consommations": consommations,
	"ecs . systeme . cecs": cecs,
	"ecs . systeme . caux": caux,
	"ecs . systeme . caux . gen": caux_gen,
	"ecs . systeme . caux . dist": caux_dist,
	"ecs . systeme . rdim": rdim,
	"ecs . systeme . qgw": qgw,
	"ecs . systeme . qgw rec": qgw_rec,
	"ecs . systeme . qgw rec . j": qgw_rec_j,
	"ecs . systeme . qdw": qdw,
	"ecs . systeme . qdw . j": qdw_j,
	"ecs . systeme . qdw ind vc": qdw_ind_vc,
	"ecs . systeme . qdw ind vc . j": qdw_ind_vc_j,
	"ecs . systeme . qdw col vc": qdw_col_vc,
	"ecs . systeme . qdw col vc . j": qdw_col_vc_j,
	"ecs . systeme . qdw col hvc": qdw_col_hvc,
	"ecs . systeme . qdw col hvc . j": qdw_col_hvc_j,
	"ecs . systeme . qcirb": qcirb,
	"ecs . systeme . qcirb . j": qcirb_j,
	"ecs . systeme . qtrac": qtrac,
	"ecs . systeme . qtrac . j": qtrac_j,
	"ecs . systeme . iecs": iecs,
	"ecs . systeme . rd": rd,
	"ecs . systeme . rg": rg,
	"ecs . systeme . rs": rs,
	"ecs . systeme . rgs": rgs,
	"ecs . systeme . bouclage reseau": bouclage_reseau,
	"ecs . systeme . isolation reseau": isolation_reseau,
	"ecs . systeme . niveaux reseau": niveaux_reseau,
	"ecs . systeme . alimentation contigue": alimentation_contigue,
	"ecs . systeme . vs": vs,
	"ecs . systeme . stockage volume chauffe": stockage_volume_chauffe,
};
