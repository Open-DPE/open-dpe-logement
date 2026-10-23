import type { Context, Rule } from "../../core.js";

import {
	type ParMois,
	Scenario,
	common,
	enveloppe,
	refroidissement,
} from "../common.js";

import {
	minimum,
	pourChaqueMois,
	somme,
	sommeDeChaqueMois,
} from "../../mecanisms/index.js";

import generateur from "./refroidissement.generateur.js";
import installation from "./refroidissement.installation.js";
import systeme from "./refroidissement.systeme.js";

function consommations(ctx: Context): Array<common.Consommation> {
	return [
		...ctx
			.get("refroidissement . systemes")
			.flatMap((i) => ctx.get("refroidissement . systeme . consommations", i)),
	];
}

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/38
 */
function caux(ctx: Context): number {
	return somme(
		...ctx
			.get("refroidissement . installations")
			.map((i) => ctx.get("refroidissement . installation . caux", i)),
	);
}

function bfr(ctx: Context): number {
	return sommeDeChaqueMois(ctx.get("refroidissement . bfr . j"));
}

function bfr_j(ctx: Context): ParMois<number> {
	const gv = ctx.get("enveloppe . gv");
	const tint = ctx.get("refroidissement . tint");
	const as = ctx.get("refroidissement . as . j");
	const ai = ctx.get("refroidissement . ai . j");
	const fut = ctx.get("refroidissement . fut");
	const rbth = ctx.get("refroidissement . rbth");
	const text_moy = ctx.get("refroidissement . text moy");
	const nref = ctx.get("refroidissement . nref");
	return pourChaqueMois((m) => {
		if (1 / 2 > rbth[m]) return 0;
		if (text_moy[m] === null) return 0;
		return (
			(as[m] + ai[m]) / 1000 -
			fut[m] * (gv / 1000) * (text_moy[m] - tint) * nref[m]
		);
	});
}

function fut(ctx: Context): ParMois<number> {
	const t = ctx.get("refroidissement . t");
	const rbth = ctx.get("refroidissement . rbth");
	const a = 1 + t / 15;
	return pourChaqueMois((m) => {
		if (rbth[m] > 0 && rbth[m] != 1)
			return (1 - rbth[m] ** -a) / (1 - rbth[m] ** (-a - 1));
		else if (rbth[m] == 1) return a / (a + 1);
		else return 0;
	});
}

function rbth(ctx: Context): ParMois<number> {
	const gv = ctx.get("enveloppe . gv");
	const nref = ctx.get("refroidissement . nref");
	const tint = ctx.get("refroidissement . tint");
	const text_moy = ctx.get("refroidissement . text moy");
	const as = ctx.get("refroidissement . as . j");
	const ai = ctx.get("refroidissement . ai . j");
	return pourChaqueMois((m) => {
		if (text_moy[m] === null) return 0;
		let rbth = gv * (text_moy[m] - tint) * nref[m];
		rbth = rbth > 0 ? (as[m] + ai[m]) / rbth : 0;
		return rbth >= 0 ? rbth : 0;
	});
}

function as(ctx: Context): number {
	return sommeDeChaqueMois(ctx.get("refroidissement . as . j"));
}

function as_j(ctx: Context): ParMois<number> {
	const sse = ctx.get("enveloppe . sse . j");
	const e = ctx.get("refroidissement . e");
	return pourChaqueMois((m) => sse[m] * e[m] * 1000);
}

function ai(ctx: Context): number {
	return sommeDeChaqueMois(ctx.get("refroidissement . ai . j"));
}

function ai_j(ctx: Context): ParMois<number> {
	const sh = ctx.get("batiment . surface reference");
	const nadeq = ctx.get("ecs . nadeq");
	const nref = ctx.get("refroidissement . nref");
	return pourChaqueMois(
		(m) => ((3.18 + 0.34) * sh + 90 * (132 / 168) * nadeq) * nref[m],
	);
}

function e(ctx: Context): ParMois<number> {
	const sollicitations = ctx.get("climat . sollicitations");
	return pourChaqueMois((m) => {
		switch (ctx.scenario) {
			case Scenario.conventionnel:
				return sollicitations[m].efr28;
			case Scenario.depensier:
				return sollicitations[m].efr26;
		}
	});
}

function text_moy(ctx: Context): ParMois<number | null> {
	const sollicitations = ctx.get("climat . sollicitations");
	return pourChaqueMois((m) => {
		switch (ctx.scenario) {
			case Scenario.conventionnel:
				return sollicitations[m].textmoy28;
			case Scenario.depensier:
				return sollicitations[m].textmoy26;
		}
	});
}

function nref(ctx: Context): ParMois<number> {
	const sollicitations = ctx.get("climat . sollicitations");
	return pourChaqueMois((m) => {
		switch (ctx.scenario) {
			case Scenario.conventionnel:
				return sollicitations[m].nref28;
			case Scenario.depensier:
				return sollicitations[m].nref26;
		}
	});
}

function tint(ctx: Context): number {
	switch (ctx.scenario) {
		case Scenario.conventionnel:
			return 28;
		case Scenario.depensier:
			return 26;
	}
}

function t(ctx: Context): number {
	const gv = ctx.get("enveloppe . gv");
	const cin = ctx.get("refroidissement . cin");
	return gv > 0 ? cin / (3600 * gv) : 0;
}

function cin(ctx: Context): number {
	const sh = ctx.get("batiment . surface reference");
	switch (ctx.get("enveloppe . inertie")) {
		case enveloppe.common.Inertie.enum.legere:
			return 110000 * sh;
		case enveloppe.common.Inertie.enum.moyenne:
			return 165000 * sh;
		case enveloppe.common.Inertie.enum.lourde:
			return 260000 * sh;
		case enveloppe.common.Inertie.enum.tres_lourde:
			return 260000 * sh;
	}
}

function ratio_couverture(ctx: Context): number {
	const sh = ctx.get("batiment . surface reference");
	const sh_fr = ctx.get("refroidissement . surface thermique");
	return minimum(1, sh_fr / sh);
}

function surface_thermique(ctx: Context): number {
	return somme(
		...ctx
			.get("refroidissement . installations")
			.map((i) => ctx.get("refroidissement . installation . surface", i)),
	);
}

function generateurs(
	ctx: Context,
): Array<refroidissement.generateur.Generateur> {
	return ctx.situation.refroidissement.generateurs;
}

function installations(
	ctx: Context,
): Array<refroidissement.installation.Installation> {
	return ctx.situation.refroidissement.installations;
}

function systemes(ctx: Context): Array<{
	installation: refroidissement.installation.Installation;
	generateur: refroidissement.generateur.Generateur;
}> {
	return ctx.situation.refroidissement.installations.flatMap((i) =>
		i.systemes.map((s) => ({
			installation: i,
			generateur: refroidissement.findGenerateur(
				s.generateur_id,
				ctx.situation.refroidissement,
			),
		})),
	);
}

export default {
	"refroidissement . consommations": consommations,
	"refroidissement . caux": caux,
	"refroidissement . bfr": bfr,
	"refroidissement . bfr . j": bfr_j,
	"refroidissement . fut": fut,
	"refroidissement . rbth": rbth,
	"refroidissement . ai": ai,
	"refroidissement . ai . j": ai_j,
	"refroidissement . as": as,
	"refroidissement . as . j": as_j,
	"refroidissement . e": e,
	"refroidissement . text moy": text_moy,
	"refroidissement . nref": nref,
	"refroidissement . tint": tint,
	"refroidissement . t": t,
	"refroidissement . cin": cin,
	"refroidissement . ratio couverture": ratio_couverture,
	"refroidissement . surface thermique": surface_thermique,
	"refroidissement . generateurs": generateurs,
	"refroidissement . installations": installations,
	"refroidissement . systemes": systemes,
	...generateur,
	...installation,
	...systeme,
} satisfies Record<string, Rule<any, any>>;
