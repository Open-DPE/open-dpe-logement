import type { Context, Rule } from "../../core.js";

import {
	type ParMois,
	Mois,
	Scenario,
	common,
	chauffage,
	enveloppe,
} from "../common.js";

import {
	pourChaqueMois,
	somme,
	sommeDeChaqueMois,
	sommePourChaqueMois,
} from "../../mecanisms/index.js";

import generateur from "./chauffage.generateur.js";
import cascade from "./chauffage.cascade.js";
import installation from "./chauffage.installation.js";
import emetteur from "./chauffage.emetteur.js";
import emission from "./chauffage.emission.js";
import systeme from "./chauffage.systeme.js";

function consommations(ctx: Context): Array<common.Consommation> {
	return [
		...ctx
			.get("chauffage . systemes")
			.flatMap((s) => ctx.get("chauffage . systeme . consommations", s)),
	];
}

function bch(ctx: Context): number {
	return sommeDeChaqueMois(ctx.get("chauffage . bch . j"));
}

function bch_j(ctx: Context): ParMois<number> {
	const bch_hp = ctx.get("chauffage . bch hp . j");
	const qgw_rec = ctx.get("ecs . qgw rec . j");
	const qdw_rec = ctx.get("ecs . qdw rec . j");
	const qgen_ecs_rec = ctx.get("ecs . qgen rec . j");
	const qgen_rec = ctx.get("chauffage . qgen rec . j");
	return pourChaqueMois(
		(m) =>
			bch_hp[m] -
			(qgw_rec[m] + qgen_ecs_rec[m] + qdw_rec[m] + qgen_rec[m]) / 1000,
	);
}

function bch_hp(ctx: Context): number {
	return sommeDeChaqueMois(ctx.get("chauffage . bch hp . j"));
}

function bch_hp_j(ctx: Context): ParMois<number> {
	const bv = ctx.get("chauffage . bv");
	const dh = ctx.get("chauffage . dh");
	return pourChaqueMois((m) => (bv[m] * dh[m]) / 1000);
}

function bv(ctx: Context): ParMois<number> {
	const gv = ctx.get("enveloppe . gv");
	const f = ctx.get("chauffage . f . j");
	return pourChaqueMois((mois) => gv * (1 - f[mois]));
}

/**
 * todo - Implémenter les méthodes DPE Appartement depuis les données DPE Immeuble
 */
function pch(ctx: Context): number {
	const rp = ctx.get("batiment . ratio proratisation");
	const gv = ctx.get("enveloppe . gv");
	const tbase = ctx.get("climat . tbase");
	return (1.2 * gv * (1 / rp) * (19 - tbase)) / (1000 * 0.95 ** 3);
}

function f(ctx: Context): number {
	const nj = ctx.get("climat . nj");
	const nj_j = ctx.get("climat . nj . j");
	const f = ctx.get("chauffage . f . j");
	return somme(...Object.values(Mois).map((m) => f[m] * (nj_j[m] / nj)));
}

function f_j(ctx: Context): ParMois<number> {
	const gv = ctx.get("enveloppe . gv");
	const inertie = ctx.get("enveloppe . inertie");
	const as = ctx.get("chauffage . as . j");
	const ai = ctx.get("chauffage . ai . j");
	const dh = ctx.get("chauffage . dh");
	return pourChaqueMois((mois) => {
		if (gv === 0 || dh[mois] === 0) return 0;
		const x = (as[mois] + ai[mois]) / (gv * dh[mois]);
		switch (inertie) {
			case enveloppe.common.Inertie.enum.tres_lourde:
			case enveloppe.common.Inertie.enum.lourde:
				return (x - x ** 3.6) / (1 - x ** 3.6);
			case enveloppe.common.Inertie.enum.moyenne:
				return (x - x ** 2.9) / (1 - x ** 2.9);
			case enveloppe.common.Inertie.enum.legere:
				return (x - x ** 2.5) / (1 - x ** 2.5);
		}
	});
}

function as(ctx: Context): number {
	return sommeDeChaqueMois(ctx.get("chauffage . as . j"));
}

function as_j(ctx: Context): ParMois<number> {
	const e = ctx.get("chauffage . e");
	const sse = ctx.get("enveloppe . sse . j");
	return pourChaqueMois((mois) => {
		return sse[mois] * e[mois] * 1000;
	});
}

function ai(ctx: Context): number {
	return sommeDeChaqueMois(ctx.get("chauffage . ai . j"));
}

function ai_j(ctx: Context): ParMois<number> {
	const sh = ctx.get("batiment . surface reference");
	const nadeq = ctx.get("ecs . nadeq");
	const nref = ctx.get("chauffage . nref");
	return pourChaqueMois((mois) => {
		return ((3.18 + 0.34) * sh + 90 * (132 / 168) * nadeq) * nref[mois];
	});
}

function qgen(ctx: Context): number {
	return somme(
		...ctx
			.get("chauffage . generateurs")
			.map((g) => ctx.get("chauffage . generateur . qgen", g)),
	);
}

function qgen_rec(ctx: Context): number {
	return somme(
		...ctx
			.get("chauffage . generateurs")
			.map((g) => ctx.get("chauffage . generateur . qgen rec", g)),
	);
}

function qgen_rec_j(ctx: Context): ParMois<number> {
	return sommePourChaqueMois(
		...ctx
			.get("chauffage . generateurs")
			.map((g) => ctx.get("chauffage . generateur . qgen rec . j", g)),
	);
}

function e(ctx: Context): ParMois<number> {
	const sollicitations = ctx.get("climat . sollicitations");
	return pourChaqueMois((mois) => sollicitations[mois].e);
}

function text(ctx: Context): ParMois<number | null> {
	const sollicitations = ctx.get("climat . sollicitations");
	return pourChaqueMois((mois) => sollicitations[mois].text);
}

function nref(ctx: Context): ParMois<number> {
	const sollicitations = ctx.get("climat . sollicitations");
	return pourChaqueMois((m) => {
		switch (ctx.scenario) {
			case Scenario.conventionnel:
				return sollicitations[m].nref19;
			case Scenario.depensier:
				return sollicitations[m].nref21;
		}
	});
}

function dh(ctx: Context): ParMois<number> {
	const sollicitations = ctx.get("climat . sollicitations");
	return pourChaqueMois((m) => {
		switch (ctx.scenario) {
			case Scenario.conventionnel:
				return sollicitations[m].dh19;
			case Scenario.depensier:
				return sollicitations[m].dh21;
		}
	});
}

function dh14(ctx: Context): ParMois<number> {
	const sollicitations = ctx.get("climat . sollicitations");
	return pourChaqueMois((m) => sollicitations[m].dh14);
}

function tcons(ctx: Context): number {
	switch (ctx.scenario) {
		case Scenario.conventionnel:
			return 19;
		case Scenario.depensier:
			return 21;
	}
}

function effet_joule(ctx: Context): boolean {
	const surface_thermique = ctx.get("chauffage . surface thermique");
	const surface_effet_joule = somme(
		...ctx
			.get("chauffage . installations")
			.filter((i) => ctx.get("chauffage . installation . effet joule", i))
			.map((i) => ctx.get("chauffage . installation . surface", i)),
	);
	return surface_effet_joule > surface_thermique / 2;
}

function fut_pac_hybride(ctx: Context): number {
	switch (ctx.get("climat . zone climatique")) {
		case common.ZoneClimatique.enum.H1a:
		case common.ZoneClimatique.enum.H1b:
		case common.ZoneClimatique.enum.H1c:
			return 0.8;
		case common.ZoneClimatique.enum.H2a:
		case common.ZoneClimatique.enum.H2b:
		case common.ZoneClimatique.enum.H2c:
		case common.ZoneClimatique.enum.H2d:
			return 0.83;
		case common.ZoneClimatique.enum.H3:
			return 0.88;
	}
}

function surface_thermique(ctx: Context): number {
	return somme(
		...ctx
			.get("chauffage . installations")
			.map((i) => ctx.get("chauffage . installation . surface", i)),
	);
}

function installations(
	ctx: Context,
): Array<chauffage.installation.Installation> {
	return ctx.situation.chauffage.installations;
}

function generateurs(ctx: Context): Array<chauffage.generateur.Generateur> {
	return ctx.situation.chauffage.generateurs;
}

function cascades(ctx: Context): Array<chauffage.cascade.Cascade> {
	return ctx.situation.chauffage.cascades;
}

function emetteurs(ctx: Context): Array<chauffage.emetteur.Emetteur> {
	return ctx.situation.chauffage.emetteurs;
}

function systemes(ctx: Context): Array<{
	installation: chauffage.installation.Installation;
	generateur: chauffage.generateur.Generateur;
	systeme: chauffage.systeme.Systeme;
}> {
	return ctx
		.get("chauffage . installations")
		.flatMap((i) => ctx.get("chauffage . installation . systemes", i));
}

export default {
	"chauffage . consommations": consommations,
	"chauffage . bch": bch,
	"chauffage . bch . j": bch_j,
	"chauffage . bch hp": bch_hp,
	"chauffage . bch hp . j": bch_hp_j,
	"chauffage . bv": bv,
	"chauffage . pch": pch,
	"chauffage . f": f,
	"chauffage . f . j": f_j,
	"chauffage . ai": ai,
	"chauffage . ai . j": ai_j,
	"chauffage . as": as,
	"chauffage . as . j": as_j,
	"chauffage . qgen": qgen,
	"chauffage . qgen rec": qgen_rec,
	"chauffage . qgen rec . j": qgen_rec_j,
	"chauffage . e": e,
	"chauffage . text": text,
	"chauffage . nref": nref,
	"chauffage . dh": dh,
	"chauffage . dh14": dh14,
	"chauffage . tcons": tcons,
	"chauffage . effet joule": effet_joule,
	"chauffage . fut pac hybride": fut_pac_hybride,
	"chauffage . surface thermique": surface_thermique,
	"chauffage . installations": installations,
	"chauffage . generateurs": generateurs,
	"chauffage . cascades": cascades,
	"chauffage . emetteurs": emetteurs,
	"chauffage . systemes": systemes,
	...generateur,
	...cascade,
	...installation,
	...emetteur,
	...emission,
	...systeme,
} satisfies Record<string, Rule<any, any>>;
