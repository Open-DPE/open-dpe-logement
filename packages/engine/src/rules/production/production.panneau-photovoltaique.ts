import { type Context } from "../../core.js";
import { pourChaqueMois, valeurForfaitaire } from "../../mecanisms/index.js";
import { type ParMois, production } from "../common.js";

type Scope = production.panneauPhotovoltaique.PanneauPhotovoltaique;

function ppv(ctx: Context, scope: Scope): ParMois<number> {
	const epv = ctx.get("production . epv");
	const kpv = ctx.get("production . panneau photovoltaique . kpv", scope);
	const spv = ctx.get("production . panneau photovoltaique . spv", scope);
	return pourChaqueMois((mois) => kpv * spv * 0.17 * epv[mois] * 0.86);
}

function kpv(ctx: Context, scope: Scope): number {
	return valeurForfaitaire({
		ctx: ctx,
		table: "production . kpv",
		valeur: "kpv",
		criteres: {
			orientation: scope.orientation,
			inclinaison: scope.inclinaison,
		},
	});
}

function spv(ctx: Context, scope: Scope): number {
	return (
		ctx.get("production . panneau photovoltaique . surface", scope) ||
		ctx.get("production . panneau photovoltaique . modules", scope) * 1.6
	);
}

function surface(ctx: Context, scope: Scope): number | null {
	return scope.surface;
}

function modules(ctx: Context, scope: Scope): number {
	return scope.modules || 1;
}

export default {
	"production . panneau photovoltaique . ppv": ppv,
	"production . panneau photovoltaique . kpv": kpv,
	"production . panneau photovoltaique . spv": spv,
	"production . panneau photovoltaique . modules": modules,
	"production . panneau photovoltaique . surface": surface,
};
