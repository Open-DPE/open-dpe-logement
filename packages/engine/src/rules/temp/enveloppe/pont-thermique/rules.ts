import * as models from "@open-dpe-logement/schemas";
import type { Context } from "../../../../core/context.js";
import * as formulas from "./formulas.js";
import { NAMESPACE, RULES } from "./constants.js";
import { type PontThermiqueInput, create_input } from "./input.js";

export const REGISTRY = {
	[NAMESPACE]: {
		[RULES.pt]: pt,
		[RULES.kpt]: kpt,
	},
};

type PontThermique = models.enveloppe.pontThermique.PontThermique;

export function pt(
	ctx: Context,
	item: PontThermique,
): ReturnType<typeof formulas.calcule_pt> {
	return ctx.register(NAMESPACE, RULES.pt, item, () =>
		formulas.calcule_pt({
			...input(ctx, item),
			kpt: kpt(ctx, item),
		}),
	);
}

export function kpt(
	ctx: Context,
	item: PontThermique,
): ReturnType<typeof formulas.calcule_kpt> {
	return ctx.register(NAMESPACE, RULES.kpt, item, () =>
		formulas.calcule_kpt(input(ctx, item)),
	);
}

export function input(ctx: Context, item: PontThermique): PontThermiqueInput {
	return ctx.once(NAMESPACE, "input", item, () =>
		create_input({
			diagnostic: ctx.diagnostic,
			pont_thermique: item,
		}),
	);
}
