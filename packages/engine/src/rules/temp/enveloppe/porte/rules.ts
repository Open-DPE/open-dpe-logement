import * as models from "@open-dpe-logement/schemas";
import type { Context } from "../../../../core/context.js";
import * as paroi from "../paroi/rules.js";
import { type PorteInput, create_input } from "./input.js";
import * as formulas from "./formulas.js";
import { NAMESPACE, RULES } from "./constants.js";

export const REGISTRY = {
	[NAMESPACE]: {
		[RULES.aiu]: aiu,
		[RULES.isolation_aiu]: isolation_aiu,
		[RULES.sdep]: sdep,
		[RULES.b]: b,
		[RULES.dp]: dp,
		[RULES.u]: u,
	},
};

type Porte = models.enveloppe.porte.Porte;

export function aiu(ctx: Context, item: Porte): ReturnType<typeof paroi.aiu> {
	return ctx.register(NAMESPACE, RULES.aiu, item, () => paroi.aiu(item));
}

export function isolation_aiu(
	ctx: Context,
	item: Porte,
): ReturnType<typeof formulas.calcule_isolation_aiu> {
	return ctx.register(NAMESPACE, RULES.isolation_aiu, item, () =>
		formulas.calcule_isolation_aiu(),
	);
}

export function sdep(ctx: Context, item: Porte): ReturnType<typeof paroi.sdep> {
	return ctx.register(NAMESPACE, RULES.sdep, item, () => paroi.sdep(item));
}

export function b(ctx: Context, item: Porte): ReturnType<typeof paroi.b> {
	return ctx.register(NAMESPACE, RULES.b, item, () => {
		const { isolation } = input(ctx, item);
		return paroi.b(ctx, item, isolation);
	});
}

export function dp(
	ctx: Context,
	item: Porte,
): ReturnType<typeof formulas.calcule_dp> {
	return ctx.register(NAMESPACE, RULES.dp, item, () =>
		formulas.calcule_dp({
			sdep: sdep(ctx, item),
			b: b(ctx, item),
			u: u(ctx, item),
		}),
	);
}

export function u(
	ctx: Context,
	item: Porte,
): ReturnType<typeof formulas.calcule_u> {
	return ctx.register(NAMESPACE, RULES.u, item, () =>
		formulas.calcule_u(input(ctx, item)),
	);
}

export function input(ctx: Context, item: Porte): PorteInput {
	return ctx.once(NAMESPACE, "input", item, () => create_input(item));
}
