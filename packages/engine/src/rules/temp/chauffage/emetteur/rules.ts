import * as models from "@open-dpe-logement/schemas";
import type { Context } from "../../../core/context.js";
import * as formulas from "./formulas.js";
import { create_input } from "./input.js";
import { NAMESPACE, RULES } from "./constants.js";

export const REGISTRY = {
	[NAMESPACE]: {
		[RULES.delta_pem]: delta_pem,
		[RULES.fcot]: fcot,
		[RULES.dtheta_dim]: dtheta_dim,
	},
};

type Emetteur = models.chauffage.emetteur.Emetteur;

export function delta_pem(
	ctx: Context,
	item: Emetteur,
): ReturnType<typeof formulas.calcule_delta_pem> {
	return ctx.register(NAMESPACE, RULES.delta_pem, item, () =>
		formulas.calcule_delta_pem(input(ctx, item)),
	);
}

export function fcot(
	ctx: Context,
	item: Emetteur,
): ReturnType<typeof formulas.calcule_fcot> {
	return ctx.register(NAMESPACE, RULES.fcot, item, () =>
		formulas.calcule_fcot(input(ctx, item)),
	);
}

export function dtheta_dim(
	ctx: Context,
	item: Emetteur,
): ReturnType<typeof formulas.calcule_dtheta_dim> {
	return ctx.register(NAMESPACE, RULES.dtheta_dim, item, () =>
		formulas.calcule_dtheta_dim(input(ctx, item)),
	);
}

export function input(ctx: Context, item: Emetteur) {
	return ctx.once(NAMESPACE, "input", () =>
		create_input({ emetteur: item, diagnostic: ctx.diagnostic }),
	);
}
