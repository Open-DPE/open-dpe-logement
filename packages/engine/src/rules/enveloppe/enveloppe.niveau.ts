import type { Context } from "../../core.js";
import { enveloppe } from "../common.js";

type Scope = enveloppe.niveau.Niveau;

function inertie(ctx: Context, scope: Scope): enveloppe.common.Inertie {
	const values = [
		ctx.get("enveloppe . niveau . inertie . parois verticales", scope),
		ctx.get("enveloppe . niveau . inertie . planchers hauts", scope),
		ctx.get("enveloppe . niveau . inertie . planchers bas", scope),
	];

	const count = values.filter(
		(value) => value === enveloppe.common.Inertie.enum.lourde,
	).length;

	if (count === 3) return enveloppe.common.Inertie.enum.tres_lourde;
	if (count === 2) return enveloppe.common.Inertie.enum.lourde;
	if (count === 1) return enveloppe.common.Inertie.enum.moyenne;
	return enveloppe.common.Inertie.enum.legere;
}

function surface(ctx: Context, scope: Scope): number {
	return scope.surface;
}

function inertie_parois_verticales(
	ctx: Context,
	scope: Scope,
): enveloppe.common.InertieParoi {
	return scope.inertie_paroi_verticale || enveloppe.common.Inertie.enum.legere;
}

function inertie_planchers_hauts(
	ctx: Context,
	scope: Scope,
): enveloppe.common.InertieParoi {
	return scope.inertie_plancher_haut || enveloppe.common.Inertie.enum.legere;
}

function inertie_planchers_bas(
	ctx: Context,
	scope: Scope,
): enveloppe.common.InertieParoi {
	return scope.inertie_plancher_bas || enveloppe.common.Inertie.enum.legere;
}

export default {
	"enveloppe . niveau . inertie": inertie,
	"enveloppe . niveau . surface": surface,
	"enveloppe . niveau . inertie . parois verticales": inertie_parois_verticales,
	"enveloppe . niveau . inertie . planchers hauts": inertie_planchers_hauts,
	"enveloppe . niveau . inertie . planchers bas": inertie_planchers_bas,
};
