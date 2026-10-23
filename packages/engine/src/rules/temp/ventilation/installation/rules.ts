import * as models from "@open-dpe-logement/schemas";
import { type Context } from "../../../core/context.js";
import * as constants from "../../temp/constants.js";
import * as formulas from "./formulas.js";
import { type InstallationInput, create_input } from "./input.js";
import { NAMESPACE, RULES } from "./constants.js";

export const REGISTRY = {
	[NAMESPACE]: {
		[RULES.consommations]: consommations,
		[RULES.caux]: caux,
		[RULES.caux_enr]: caux_enr,
		[RULES.pvent_moy]: pvent_moy,
		[RULES.rut]: rut,
		[RULES.rdim]: rdim,
		[RULES.debits]: debits,
		[RULES.hvent]: hvent,
	},
};

type Installation = models.ventilation.installation.Installation;

export function consommations(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_consommations> {
	return ctx.register(NAMESPACE, RULES.consommations, item, () =>
		formulas.calcule_consommations({
			caux: caux(ctx, item),
			caux_enr: caux_enr(ctx, item),
		}),
	);
}

export function caux(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_caux> {
	return ctx.register(NAMESPACE, RULES.caux, item, () =>
		formulas.calcule_caux({
			rdim: rdim(ctx, item),
			pvent_moy: pvent_moy(ctx, item),
			rut: rut(ctx, item),
		}),
	);
}

export function caux_enr(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_caux_enr> {
	return ctx.register(NAMESPACE, RULES.caux_enr, item, () =>
		formulas.calcule_caux_enr({
			celec: ctx.resolve(
				constants.production.NAMESPACE,
				constants.production.RULES.celec,
			),
			celec_ac: ctx.resolve(
				constants.production.NAMESPACE,
				constants.production.RULES.celec_ac,
			),
			caux: caux(ctx, item),
		}),
	);
}

export function pvent_moy(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_pvent_moy> {
	return ctx.register(NAMESPACE, RULES.pvent_moy, item, () =>
		formulas.calcule_pvent_moy({
			...input(ctx, item),
			qvarep_conv: debits(ctx, item).qvarep_conv,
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

export function rut(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_rut> {
	return ctx.register(NAMESPACE, RULES.rut, item, () =>
		formulas.calcule_rut(input(ctx, item)),
	);
}

export function debits(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_debits> {
	return ctx.register(NAMESPACE, RULES.debits, item, () =>
		formulas.calcule_debits(input(ctx, item)),
	);
}

export function hvent(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_hvent> {
	return ctx.register(NAMESPACE, RULES.hvent, item, () =>
		formulas.calcule_hvent({
			...input(ctx, item),
			rdim: rdim(ctx, item),
			qvarep_conv: debits(ctx, item).qvarep_conv,
		}),
	);
}

export function input(ctx: Context, item: Installation): InstallationInput {
	return ctx.once(NAMESPACE, "input", () =>
		create_input({ installation: item, diagnostic: ctx.diagnostic }),
	);
}
