import type { Context } from "../../core.js";
import { enveloppe } from "../common.js";

type Scope = enveloppe.localNonChauffe.baie.Baie;

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/40
 */
function aue(ctx: Context, scope: Scope): number {
	switch (
		ctx.get("enveloppe . local non chauffe . baie . mitoyennete", scope)
	) {
		case enveloppe.common.Mitoyennete.enum.exterieur:
		case enveloppe.common.Mitoyennete.enum.enterre:
		case enveloppe.common.Mitoyennete.enum.local_non_accessible:
			return ctx.get("enveloppe . local non chauffe . baie . surface", scope);
		default:
			return 0;
	}
}

function aiu(ctx: Context, scope: Scope): number {
	switch (
		ctx.get("enveloppe . local non chauffe . baie . mitoyennete", scope)
	) {
		case enveloppe.common.Mitoyennete.enum.local_residentiel:
		case enveloppe.common.Mitoyennete.enum.local_non_residentiel:
			return ctx.get("enveloppe . local non chauffe . baie . surface", scope);
		default:
			return 0;
	}
}

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/39
 */
function isolation(ctx: Context, scope: Scope): boolean {
	switch (
		ctx.get("enveloppe . local non chauffe . baie . type vitrage", scope)
	) {
		case enveloppe.baie.TypeVitrage.enum.triple_vitrage:
		case enveloppe.baie.TypeVitrage.enum.triple_vitrage_fe:
			return true;
		default:
			return false;
	}
}

function surface(ctx: Context, scope: Scope): number {
	return scope.position.surface;
}

function mitoyennete(ctx: Context, scope: Scope): enveloppe.common.Mitoyennete {
	return scope.position.mitoyennete;
}

function type_vitrage(ctx: Context, scope: Scope): enveloppe.baie.TypeVitrage {
	return scope.type_vitrage ?? enveloppe.baie.TypeVitrage.enum.simple_vitrage;
}

export default {
	"enveloppe . local non chauffe . baie . aue": aue,
	"enveloppe . local non chauffe . baie . aiu": aiu,
	"enveloppe . local non chauffe . baie . surface": surface,
	"enveloppe . local non chauffe . baie . mitoyennete": mitoyennete,
	"enveloppe . local non chauffe . baie . isolation": isolation,
	"enveloppe . local non chauffe . baie . type vitrage": type_vitrage,
};
