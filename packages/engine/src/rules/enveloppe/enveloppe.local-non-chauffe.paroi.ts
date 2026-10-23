import type { Context } from "../../core.js";
import { enveloppe } from "../common.js";

type Scope = enveloppe.localNonChauffe.paroi.Paroi;

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/40
 */
function aue(ctx: Context, scope: Scope): number {
	switch (
		ctx.get("enveloppe . local non chauffe . paroi . mitoyennete", scope)
	) {
		case enveloppe.common.Mitoyennete.enum.exterieur:
		case enveloppe.common.Mitoyennete.enum.enterre:
		case enveloppe.common.Mitoyennete.enum.local_non_accessible:
			return ctx.get("enveloppe . local non chauffe . paroi . surface", scope);
		default:
			return 0;
	}
}

function aiu(ctx: Context, scope: Scope): number {
	switch (
		ctx.get("enveloppe . local non chauffe . paroi . mitoyennete", scope)
	) {
		case enveloppe.common.Mitoyennete.enum.local_residentiel:
		case enveloppe.common.Mitoyennete.enum.local_non_residentiel:
			return ctx.get("enveloppe . local non chauffe . paroi . surface", scope);
		default:
			return 0;
	}
}

function mitoyennete(ctx: Context, scope: Scope): enveloppe.common.Mitoyennete {
	return scope.position.mitoyennete;
}

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/39
 */
function isolation(ctx: Context, scope: Scope): boolean {
	return scope.isolation ? true : false;
}

function surface(ctx: Context, scope: Scope): number {
	return scope.position.surface;
}

export default {
	"enveloppe . local non chauffe . paroi . aue": aue,
	"enveloppe . local non chauffe . paroi . aiu": aiu,
	"enveloppe . local non chauffe . paroi . mitoyennete": mitoyennete,
	"enveloppe . local non chauffe . paroi . isolation": isolation,
	"enveloppe . local non chauffe . paroi . surface": surface,
};
