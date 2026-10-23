import * as models from "@open-dpe-logement/schemas";
import type { Context } from "../../../core/context.js";
import * as constants from "../../temp/constants.js";
import * as formulas from "./formulas.js";
import { NAMESPACE, RULES } from "./constants.js";
import { create_input, type InstallationInput } from "./input.js";

export const REGISTRY = {
	[NAMESPACE]: {
		[RULES.becs]: becs,
		[RULES.caux_dist]: caux_dist,
		[RULES.rdim]: rdim,
		[RULES.fecs]: fecs,
		[RULES.qdw]: qdw,
		[RULES.qdw_ind_vc]: qdw_ind_vc,
		[RULES.qdw_col_vc]: qdw_col_vc,
		[RULES.qdw_col_hvc]: qdw_col_hvc,
	},
};

type Installation = models.ecs.installation.Installation;

export function becs(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_becs> {
	return ctx.register(NAMESPACE, RULES.becs, item, () =>
		formulas.calcule_becs({
			becs: ctx.resolve(constants.ecs.NAMESPACE, constants.ecs.RULES.becs),
			rdim: rdim(ctx, item),
		}),
	);
}

export function caux_dist(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_caux_dist> {
	return ctx.register(NAMESPACE, RULES.caux_dist, item, () =>
		formulas.calcule_caux_dist({
			caux_dist: item.systemes.map((s) =>
				ctx.resolve(
					constants.ecs.systeme.NAMESPACE,
					constants.ecs.systeme.RULES.caux_dist,
					s,
				),
			),
		}),
	);
}

export function rdim(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_rdim> {
	return ctx.register(NAMESPACE, RULES.rdim, item, () =>
		formulas.calcule_rdim(input(ctx, item)),
	);
}

export function fecs(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_fecs> {
	return ctx.register(NAMESPACE, RULES.fecs, item, () =>
		formulas.calcule_fecs({
			...input(ctx, item),
			zone_climatique: ctx.resolve(
				constants.climat.NAMESPACE,
				constants.climat.RULES.zone_climatique,
			),
		}),
	);
}

export function qdw(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_qdw> {
	return ctx.register(NAMESPACE, RULES.qdw, item, () =>
		formulas.calcule_qdw({
			qdw_ind_vc: qdw_ind_vc(ctx, item),
			qdw_col_vc: qdw_col_vc(ctx, item),
			qdw_col_hvc: qdw_col_hvc(ctx, item),
		}),
	);
}

export function qdw_ind_vc(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_qdw_ind_vc> {
	return ctx.register(NAMESPACE, RULES.qdw_ind_vc, item, () =>
		formulas.calcule_qdw_ind_vc({
			...input(ctx, item),
			becs: becs(ctx, item),
		}),
	);
}

export function qdw_col_vc(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_qdw_col_vc> {
	return ctx.register(NAMESPACE, RULES.qdw_col_vc, item, () =>
		formulas.calcule_qdw_col_vc({
			...input(ctx, item),
			becs: becs(ctx, item),
		}),
	);
}

export function qdw_col_hvc(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_qdw_col_hvc> {
	return ctx.register(NAMESPACE, RULES.qdw_col_hvc, item, () =>
		formulas.calcule_qdw_col_hvc({
			...input(ctx, item),
			becs: becs(ctx, item),
		}),
	);
}

export function input(ctx: Context, item: Installation): InstallationInput {
	return ctx.once(NAMESPACE, "input", item, () =>
		create_input({ installation: item, diagnostic: ctx.diagnostic }),
	);
}
