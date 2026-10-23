import type { Context, Rule } from "../../core.js";
import { type ParMois, common, batiment, production } from "../common.js";

import {
	somme,
	sommeDeChaqueMois,
	valeurForfaitaireParMois,
} from "../../mecanisms/index.js";

import panneau_photovoltaique from "./production.panneau-photovoltaique.js";

const usages = production.Usage.enum;

type ParUsage<T> = { [usage in production.Usage]: T };

function epv(ctx: Context): ParMois<number> {
	return valeurForfaitaireParMois({
		ctx: ctx,
		table: "production . epv",
		valeur: "epv",
		criteres: {
			zone_climatique: ctx.get("climat . zone climatique"),
		},
	});
}

function ppv(ctx: Context): number {
	return sommeDeChaqueMois(
		...ctx
			.get("production . panneaux photovoltaiques")
			.map((i) => ctx.get("production . panneau photovoltaique . ppv", i)),
	);
}

function tap(ctx: Context): number {
	const tcv = ctx.get("production . tcv");
	const tapl = ctx.get("production . tapl");
	return 1 / (1 / tcv + 1 / tapl);
}

function tcv(ctx: Context): number {
	const ppv = ctx.get("production . ppv");
	const celec_tot = ctx.get("production . celec");
	return ppv / celec_tot;
}

function tapl(ctx: Context): number {
	const celec_tot = ctx.get("production . celec");
	const celec = ctx.get("production . celec . j");
	const taplp = ctx.get("production . taplp");
	const numerateur = somme(
		taplp.chauffage * celec.chauffage,
		taplp.ecs * celec.ecs,
		taplp.refroidissement * celec.refroidissement,
		taplp.eclairage * celec.eclairage,
		taplp.auxiliaires_ventilation * celec.auxiliaires_ventilation,
		taplp.auxiliaires_distribution * celec.auxiliaires_distribution,
		taplp.autres * celec.autres,
	);
	return numerateur / celec_tot;
}

function celec(ctx: Context): number {
	const celec = ctx.get("production . celec . j");
	return production.Usage.options.reduce((acc, u) => acc + celec[u], 0);
}

function celec_j(ctx: Context): ParUsage<number> {
	return {
		chauffage: somme(
			...ctx.get("chauffage . systemes").map((s) => {
				const energie = ctx.get(
					"chauffage . generateur . energie",
					s.generateur,
				);
				const caux_gen = ctx.get("chauffage . systeme . caux . gen", s);
				return energie === common.Energie.enum.electricite
					? ctx.get("chauffage . systeme . cch 1", s) + caux_gen
					: caux_gen;
			}),
		),
		refroidissement: somme(
			...ctx.get("refroidissement . systemes").map((s) => {
				const energie = ctx.get(
					"refroidissement . generateur . energie",
					s.generateur,
				);
				return energie === common.Energie.enum.electricite
					? ctx.get("refroidissement . systeme . cfr", s)
					: 0;
			}),
		),
		ecs: somme(
			...ctx.get("ecs . systemes").map((s) => {
				const energie = ctx.get("ecs . generateur . energie", s.generateur);
				const caux_gen = ctx.get("ecs . systeme . caux . gen", s);
				return energie === common.Energie.enum.electricite
					? ctx.get("ecs . systeme . cecs", s) + caux_gen
					: caux_gen;
			}),
		),
		eclairage: ctx.get("eclairage . cecl"),
		auxiliaires_ventilation: somme(
			...ctx
				.get("ventilation . installations")
				.map((i) => ctx.get("ventilation . installation . caux", i)),
		),
		auxiliaires_distribution: somme(
			...ctx
				.get("chauffage . systemes")
				.map((s) => ctx.get("chauffage . systeme . caux . dist", s)),
			...ctx
				.get("ecs . systemes")
				.map((s) => ctx.get("ecs . systeme . caux . dist", s)),
			...ctx
				.get("refroidissement . systemes")
				.map((s) => ctx.get("refroidissement . systeme . caux . dist", s)),
		),
		autres:
			ctx.get("batiment . type") === batiment.TypeBatiment.enum.maison
				? 29 * ctx.get("batiment . surface reference")
				: 28.1 * ctx.get("batiment . surface reference"),
	};
}

function celec_ac(ctx: Context): number {
	const celec = ctx.get("production . celec");
	const tap = ctx.get("production . tap");
	return celec * tap;
}

function celec_ac_j(ctx: Context): ParUsage<number> {
	const celec_tot = ctx.get("production . celec");
	const celec = ctx.get("production . celec . j");
	const celec_ac = ctx.get("production . celec ac");
	const tapl = ctx.get("production . tapl");
	const taplp = ctx.get("production . taplp");

	function calc(usage: production.Usage): number {
		return celec_ac * ((taplp[usage] * celec[usage]) / (tapl * celec_tot));
	}

	return {
		chauffage: calc(usages.chauffage),
		ecs: calc(usages.ecs),
		refroidissement: calc(usages.refroidissement),
		eclairage: calc(usages.eclairage),
		auxiliaires_ventilation: calc(usages.auxiliaires_ventilation),
		auxiliaires_distribution: calc(usages.auxiliaires_distribution),
		autres: calc(usages.autres),
	};
}

function tac(ctx: Context): number {
	const celec = ctx.get("production . celec");
	const celec_ac = ctx.get("production . celec ac");
	return celec_ac / celec;
}

function tac_j(ctx: Context): ParUsage<number> {
	const celec = ctx.get("production . celec . j");
	const celec_ac = ctx.get("production . celec ac . j");

	function calc(usage: production.Usage): number {
		return celec_ac[usage] / celec[usage];
	}

	return {
		chauffage: calc(usages.chauffage),
		refroidissement: calc(usages.refroidissement),
		ecs: calc(usages.ecs),
		eclairage: calc(usages.eclairage),
		auxiliaires_ventilation: calc(usages.auxiliaires_ventilation),
		auxiliaires_distribution: calc(usages.auxiliaires_distribution),
		autres: calc(usages.autres),
	};
}

function taplp(ctx: Context): ParUsage<number> {
	return {
		chauffage: 0.02,
		refroidissement: 0.25,
		ecs: 0.05,
		eclairage: 0.05,
		auxiliaires_ventilation: 0.5,
		auxiliaires_distribution: 0.1,
		autres: 0.45,
	};
}

function panneaux_photovoltaiques(
	ctx: Context,
): Array<production.panneauPhotovoltaique.PanneauPhotovoltaique> {
	return ctx.situation.production.panneaux_photovoltaiques;
}

export default {
	"production . epv": epv,
	"production . ppv": ppv,
	"production . tap": tap,
	"production . tcv": tcv,
	"production . tapl": tapl,
	"production . celec": celec,
	"production . celec . j": celec_j,
	"production . celec ac": celec_ac,
	"production . celec ac . j": celec_ac_j,
	"production . tac": tac,
	"production . tac . j": tac_j,
	"production . taplp": taplp,
	"production . panneaux photovoltaiques": panneaux_photovoltaiques,
	...panneau_photovoltaique,
} satisfies Record<string, Rule<any, any>>;
