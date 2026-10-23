import type { Context, Rule } from "../../core.js";
import { type ParMois, Scenario, common, batiment, ecs } from "../common.js";

import {
	somme,
	sommeDeChaqueMois,
	pourChaqueMois,
	sommePourChaqueMois,
} from "../../mecanisms/index.js";

import generateur from "./ecs.generateur.js";
import installation from "./ecs.installation.js";
import systeme from "./ecs.systeme.js";

function consommations(ctx: Context): Array<common.Consommation> {
	return [
		...ctx
			.get("ecs . systemes")
			.flatMap((s) => ctx.get("ecs . systeme . consommations", s)),
	];
}

function becs(ctx: Context): number {
	return sommeDeChaqueMois(ctx.get("ecs . becs . j"));
}

function becs_j(ctx: Context): ParMois<number> {
	const nadeq = ctx.get("ecs . nadeq");
	const tefs = ctx.get("ecs . tefs");
	const nj = ctx.get("climat . nj . j");
	return pourChaqueMois((m) => {
		switch (ctx.scenario) {
			case Scenario.conventionnel:
				return (1.163 * nadeq * 56 * (40 - tefs[m]) * nj[m]) / 1000;
			case Scenario.depensier:
				return (1.163 * nadeq * 79 * (40 - tefs[m]) * nj[m]) / 1000;
		}
	});
}

function nmax(ctx: Context): number {
	const shmoy = ctx.get("batiment . surface moyenne");
	switch (ctx.get("batiment . type")) {
		case batiment.TypeBatiment.enum.maison:
			if (shmoy < 30) return 1;
			if (shmoy < 70) return 1.75 - 0.01875 * (70 - shmoy);
			return 0.025 * shmoy;

		case batiment.TypeBatiment.enum.immeuble:
			if (shmoy < 10) return 1;
			if (shmoy < 50) return 1.75 - 0.01875 * (50 - shmoy);
			return 0.035 * shmoy;
	}
}

function nadeq(ctx: Context): number {
	const logements = ctx.get("batiment . logements");
	const nmax = ctx.get("ecs . nmax");
	return nmax < 1.75
		? nmax * logements
		: logements * (1.75 + 0.3 * (nmax - 1.75));
}

function tefs(ctx: Context): ParMois<number> {
	const sollicitations = ctx.get("climat . sollicitations");
	return pourChaqueMois((m) => sollicitations[m].tefs);
}

function surface(ctx: Context): number {
	return somme(
		...ctx
			.get("ecs . installations")
			.map((i) => ctx.get("ecs . installation . surface", i)),
	);
}

function qgw(ctx: Context): number {
	return somme(
		...ctx
			.get("ecs . generateurs")
			.map((i) => ctx.get("ecs . generateur . qgw", i)),
		...ctx.get("ecs . systemes").map((s) => ctx.get("ecs . systeme . qgw", s)),
	);
}

function qgw_rec(ctx: Context): number {
	return somme(
		...ctx
			.get("ecs . generateurs")
			.map((i) => ctx.get("ecs . generateur . qgw rec", i)),
		...ctx
			.get("ecs . systemes")
			.map((s) => ctx.get("ecs . systeme . qgw rec", s)),
	);
}

function qgw_rec_j(ctx: Context): ParMois<number> {
	return sommePourChaqueMois(
		...ctx
			.get("ecs . generateurs")
			.map((i) => ctx.get("ecs . generateur . qgw rec . j", i)),
		...ctx
			.get("ecs . systemes")
			.map((s) => ctx.get("ecs . systeme . qgw rec . j", s)),
	);
}

function qgen(ctx: Context): number {
	return somme(
		...ctx
			.get("ecs . generateurs")
			.map((i) => ctx.get("ecs . generateur . qgen", i)),
	);
}

function qgen_rec(ctx: Context): number {
	return somme(
		...ctx
			.get("ecs . generateurs")
			.map((i) => ctx.get("ecs . generateur . qgen rec", i)),
	);
}

function qgen_rec_j(ctx: Context): ParMois<number> {
	return sommePourChaqueMois(
		...ctx
			.get("ecs . generateurs")
			.map((i) => ctx.get("ecs . generateur . qgen rec . j", i)),
	);
}

function qdw(ctx: Context): number {
	return somme(
		ctx.get("ecs . qdw ind vc"),
		ctx.get("ecs . qdw col vc"),
		ctx.get("ecs . qdw col hvc"),
	);
}

function qdw_rec(ctx: Context): number {
	return sommeDeChaqueMois(ctx.get("ecs . qdw rec . j"));
}

function qdw_rec_j(ctx: Context): ParMois<number> {
	const nref = ctx.get("chauffage . nref");
	const qdw_ind_vc = ctx.get("ecs . qdw ind vc");
	const qdw_col_vc = ctx.get("ecs . qdw col vc");
	return pourChaqueMois(
		(m) => 0.48 * nref[m] * ((qdw_ind_vc + qdw_col_vc) / 8760),
	);
}

function qdw_ind_vc(ctx: Context): number {
	return somme(
		...ctx
			.get("ecs . systemes")
			.map((s) => ctx.get("ecs . systeme . qdw ind vc", s)),
	);
}

function qdw_col_vc(ctx: Context): number {
	return somme(
		...ctx
			.get("ecs . systemes")
			.map((s) => ctx.get("ecs . systeme . qdw col vc", s)),
	);
}

function qdw_col_hvc(ctx: Context): number {
	return somme(
		...ctx
			.get("ecs . systemes")
			.map((s) => ctx.get("ecs . systeme . qdw col hvc", s)),
	);
}

function generateurs(ctx: Context): ecs.generateur.Generateur[] {
	return ctx.situation.ecs.generateurs;
}

function installations(ctx: Context): ecs.installation.Installation[] {
	return ctx.situation.ecs.installations;
}

function systemes(ctx: Context): Array<{
	installation: ecs.installation.Installation;
	generateur: ecs.generateur.Generateur;
	systeme: ecs.systeme.Systeme;
}> {
	return ctx
		.get("ecs . installations")
		.flatMap((i) => ctx.get("ecs . installation . systemes", i));
}

export default {
	"ecs . consommations": consommations,
	"ecs . becs": becs,
	"ecs . becs . j": becs_j,
	"ecs . nmax": nmax,
	"ecs . nadeq": nadeq,
	"ecs . tefs": tefs,
	"ecs . surface": surface,
	"ecs . qgw": qgw,
	"ecs . qgw rec": qgw_rec,
	"ecs . qgw rec . j": qgw_rec_j,
	"ecs . qgen": qgen,
	"ecs . qgen rec": qgen_rec,
	"ecs . qgen rec . j": qgen_rec_j,
	"ecs . qdw": qdw,
	"ecs . qdw rec": qdw_rec,
	"ecs . qdw rec . j": qdw_rec_j,
	"ecs . qdw ind vc": qdw_ind_vc,
	"ecs . qdw col vc": qdw_col_vc,
	"ecs . qdw col hvc": qdw_col_hvc,
	"ecs . generateurs": generateurs,
	"ecs . installations": installations,
	"ecs . systemes": systemes,
	...generateur,
	...installation,
	...systeme,
} satisfies Record<string, Rule<any, any>>;
