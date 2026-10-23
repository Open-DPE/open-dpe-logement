import * as models from "@open-dpe-logement/schemas";
import type { Context } from "../../../core/context.js";
import * as constants from "../../temp/constants.js";
import * as formulas from "./formulas.js";
import { NAMESPACE, RULES } from "./constants.js";
import { create_input, type InstallationInput } from "./input.js";

export const REGISTRY = {
	[NAMESPACE]: {
		[RULES.rdim]: rdim,
	},
};

type Installation = models.refroidissement.installation.Installation;

export function rdim(
	ctx: Context,
	item: Installation,
): ReturnType<typeof formulas.calcule_rdim> {
	return ctx.register(NAMESPACE, RULES.rdim, item, () =>
		formulas.calcule_rdim({
			...input(ctx, item),
			sh: ctx.resolve(
				constants.batiment.NAMESPACE,
				constants.batiment.RULES.sh,
			),
		}),
	);
}

export function input(ctx: Context, item: Installation): InstallationInput {
	return ctx.once(NAMESPACE, "input", () =>
		create_input({ installation: item, diagnostic: ctx.diagnostic }),
	);
}
