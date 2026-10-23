import { type Context } from "../../core.js";
import type { Pac } from "./ecs.generateur.types.js";
import { valeurForfaitaire } from "../../mecanisms/index.js";

type Scope = Pac;

function cop(ctx: Context, scope: Scope): number {
	return (
		ctx.get("ecs . generateur . cop saisi", scope) ||
		valeurForfaitaire({
			ctx,
			table: "ecs . cop",
			valeur: "cop",
			criteres: {
				zone_climatique: ctx.get("climat . zone climatique"),
				type: ctx.get("ecs . generateur . type", scope),
				annee_installation: ctx.get(
					"ecs . generateur . annee installation",
					scope,
				),
			},
		})
	);
}

function cop_saisi(ctx: Context, scope: Scope): number | null {
	return scope.signaletique.cop;
}

export default {
	"ecs . generateur . cop": cop,
	"ecs . generateur . cop saisi": cop_saisi,
};
