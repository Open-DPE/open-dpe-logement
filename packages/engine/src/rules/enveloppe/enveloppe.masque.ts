import { type Context } from "../../core.js";
import { NonApplicable, enveloppe } from "../common.js";
import { valeurForfaitaire } from "../../mecanisms/index.js";

type Scope = {
	baie: enveloppe.baie.Baie;
	masque: enveloppe.masque.Masque;
};

function fe1(ctx: Context, scope: Scope): number | NonApplicable {
	const type = ctx.get("enveloppe . masque . type", scope);
	switch (type) {
		case enveloppe.masque.TypeMasque.enum.fond_balcon:
		case enveloppe.masque.TypeMasque.enum.fond_et_flanc_loggias:
		case enveloppe.masque.TypeMasque.enum.balcon_ou_auvent:
			return valeurForfaitaire({
				ctx: ctx,
				table: "enveloppe . masque . fe1",
				valeur: "fe1",
				criteres: {
					type,
					orientation: ctx.get(
						"enveloppe . masque . baie . orientation",
						scope,
					),
					profondeur: ctx.get("enveloppe . masque . profondeur", scope),
				},
			});
		default:
			return NonApplicable;
	}
}

function fe2(ctx: Context, scope: Scope): number | NonApplicable {
	const type = ctx.get("enveloppe . masque . type", scope);
	return type === enveloppe.masque.TypeMasque.enum.homogene
		? valeurForfaitaire({
				ctx: ctx,
				table: "enveloppe . masque . fe2",
				valeur: "fe2",
				criteres: {
					orientation: ctx.get(
						"enveloppe . masque . baie . orientation",
						scope,
					),
					hauteur: ctx.get("enveloppe . masque . hauteur", scope),
				},
			})
		: NonApplicable;
}

function omb(ctx: Context, scope: Scope): number | NonApplicable {
	const type = ctx.get("enveloppe . masque . type", scope);
	return type === enveloppe.masque.TypeMasque.enum.non_homogene
		? valeurForfaitaire({
				ctx: ctx,
				table: "enveloppe . masque . omb",
				valeur: "omb",
				criteres: {
					orientation: ctx.get(
						"enveloppe . masque . baie . orientation",
						scope,
					),
					secteur: ctx.get("enveloppe . masque . secteur", scope),
					hauteur: ctx.get("enveloppe . masque . hauteur", scope),
				},
			})
		: NonApplicable;
}

function type(ctx: Context, scope: Scope): enveloppe.masque.TypeMasque {
	return scope.masque.type;
}

function hauteur(ctx: Context, scope: Scope): number | NonApplicable {
	switch (scope.masque.type) {
		case enveloppe.masque.TypeMasque.enum.homogene:
		case enveloppe.masque.TypeMasque.enum.non_homogene:
			return scope.masque.hauteur;
		default:
			return NonApplicable;
	}
}

function profondeur(ctx: Context, scope: Scope): number | NonApplicable {
	switch (scope.masque.type) {
		case enveloppe.masque.TypeMasque.enum.fond_balcon:
		case enveloppe.masque.TypeMasque.enum.fond_et_flanc_loggias:
		case enveloppe.masque.TypeMasque.enum.balcon_ou_auvent:
			return scope.masque.profondeur;
		default:
			return NonApplicable;
	}
}

function secteur(
	ctx: Context,
	scope: Scope,
): enveloppe.masque.SecteurMasque | NonApplicable {
	switch (scope.masque.type) {
		case enveloppe.masque.TypeMasque.enum.non_homogene:
			return scope.masque.secteur;
		default:
			return NonApplicable;
	}
}

function orientation(
	ctx: Context,
	scope: Scope,
): enveloppe.common.OrientationParoi {
	return scope.baie.position.orientation;
}

export default {
	"enveloppe . masque . fe1": fe1,
	"enveloppe . masque . fe2": fe2,
	"enveloppe . masque . omb": omb,
	"enveloppe . masque . type": type,
	"enveloppe . masque . hauteur": hauteur,
	"enveloppe . masque . profondeur": profondeur,
	"enveloppe . masque . secteur": secteur,
	"enveloppe . masque . baie . orientation": orientation,
};
