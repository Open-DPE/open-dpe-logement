import { type Context } from "../../core.js";
import { enveloppe } from "../common.js";
import { valeurForfaitaire } from "../../mecanisms/index.js";

type Scope = {
	mur: enveloppe.mur.Mur;
	composant: enveloppe.mur.Composant;
};

function u0(ctx: Context, scope: Scope): number {
	const u0_saisi = ctx.get("enveloppe . mur . composant . u0 saisi", scope);
	if (u0_saisi) return u0_saisi;
	return valeurForfaitaire({
		ctx: ctx,
		table: "enveloppe . mur . u0",
		valeur: "u0",
		criteres: {
			materiau: ctx.get("enveloppe . mur . composant . materiau", scope),
			epaisseur: ctx.get("enveloppe . mur . composant . epaisseur", scope),
			annee_construction: ctx.get(
				"enveloppe . mur . annee construction",
				scope.mur,
			),
		},
	});
}

function materiau(ctx: Context, scope: Scope): enveloppe.mur.Materiau | null {
	return scope.composant.materiau;
}

function epaisseur(ctx: Context, scope: Scope): number | null {
	return scope.composant.epaisseur;
}

function materiau_ancien(ctx: Context, scope: Scope): boolean | null {
	return scope.composant.materiau_ancien;
}

function u0_saisi(ctx: Context, scope: Scope): number | null {
	return scope.composant.u0;
}

export default {
	"enveloppe . mur . composant . u0": u0,
	"enveloppe . mur . composant . materiau": materiau,
	"enveloppe . mur . composant . epaisseur": epaisseur,
	"enveloppe . mur . composant . materiau ancien": materiau_ancien,
	"enveloppe . mur . composant . u0 saisi": u0_saisi,
};
