import { type Context } from "../../core.js";
import { NonApplicable, enveloppe } from "../common.js";
import {
	estApplicable,
	maximum,
	valeurForfaitaire,
} from "../../mecanisms/index.js";

type Scope = enveloppe.pontThermique.PontThermique;

function pt(ctx: Context, scope: Scope): number {
	const kpt = ctx.get("enveloppe . pont thermique . kpt", scope);
	const c = ctx.get("enveloppe . pont thermique . c", scope);
	const l = ctx.get("enveloppe . pont thermique . longueur", scope);
	return kpt * l + c;
}

function c(ctx: Context, scope: Scope): number {
	return scope.liaison.pont_thermique_partiel ? 0.5 : 1;
}

function kpt(ctx: Context, scope: Scope): number {
	const baie = ctx.get("enveloppe . pont thermique . baie", scope);

	if (estApplicable(baie)) {
		switch (ctx.get("enveloppe . baie . type", baie)) {
			case enveloppe.baie.TypeBaie.enum.brique_verre_creuse:
			case enveloppe.baie.TypeBaie.enum.brique_verre_pleine:
			case enveloppe.baie.TypeBaie.enum.polycarbonate:
				return 0;
		}
	}

	return (
		ctx.get("enveloppe . pont thermique . kpt saisi", scope) ||
		valeurForfaitaire({
			ctx: ctx,
			table: "enveloppe . pont thermique . kpt",
			valeur: "kpt",
			criteres: {
				type: ctx.get("enveloppe . pont thermique . type", scope),
				isolation_mur: ctx.get(
					"enveloppe . pont thermique . isolation mur",
					scope,
				),
				type_isolation_mur: ctx.get(
					"enveloppe . pont thermique . type isolation mur",
					scope,
				),
				isolation_plancher: ctx.get(
					"enveloppe . pont thermique . isolation plancher",
					scope,
				),
				type_isolation_plancher: ctx.get(
					"enveloppe . pont thermique . type isolation plancher",
					scope,
				),
				retour_isolation: ctx.get(
					"enveloppe . pont thermique . retour isolation",
					scope,
				),
				largeur_dormant: ctx.get(
					"enveloppe . pont thermique . largeur dormant",
					scope,
				),
				type_pose_menuiserie: ctx.get(
					"enveloppe . pont thermique . type pose menuiserie",
					scope,
				),
			},
		})
	);
}

function type(ctx: Context, scope: Scope): enveloppe.pontThermique.TypeLiaison {
	return scope.liaison.type;
}

function longueur(ctx: Context, scope: Scope): number {
	return scope.longueur;
}

function kpt_saisi(ctx: Context, scope: Scope): number | null {
	return scope.kpt;
}

function isolation_mur(ctx: Context, scope: Scope): boolean {
	const mur = ctx.get("enveloppe . pont thermique . mur", scope);
	return (
		ctx.get("enveloppe . mur . isolation", mur) ??
		ctx.get("enveloppe . mur . annee construction", mur) >= 1975
	);
}

function type_isolation_mur(
	ctx: Context,
	scope: Scope,
): enveloppe.common.TypeIsolation | NonApplicable {
	if (!ctx.get("enveloppe . pont thermique . isolation mur", scope))
		return NonApplicable;

	const type_isolation = ctx.get(
		"enveloppe . mur . isolation . type",
		ctx.get("enveloppe . pont thermique . mur", scope),
	);
	return estApplicable(type_isolation) && type_isolation
		? type_isolation
		: enveloppe.common.TypeIsolation.enum.iti;
}

function isolation_plancher(
	ctx: Context,
	scope: Scope,
): boolean | NonApplicable {
	let plancher:
		| enveloppe.plancherBas.PlancherBas
		| enveloppe.plancherHaut.PlancherHaut
		| NonApplicable;

	plancher = ctx.get("enveloppe . pont thermique . plancher bas", scope);

	if (estApplicable(plancher)) {
		const isolation = ctx.get("enveloppe . plancher bas . isolation", plancher);

		if (null !== isolation) return isolation;

		switch (ctx.get("enveloppe . plancher bas . mitoyennete", plancher)) {
			case enveloppe.common.Mitoyennete.enum.terre_plein:
				return (
					ctx.get("enveloppe . plancher bas . annee construction", plancher) >=
					2001
				);
			default:
				return false;
		}
	}

	plancher = ctx.get("enveloppe . pont thermique . plancher haut", scope);

	if (estApplicable(plancher)) {
		const isolation = ctx.get(
			"enveloppe . plancher haut . isolation",
			plancher,
		);
		if (null !== isolation) return isolation;
		return (
			ctx.get("enveloppe . plancher haut . annee construction", plancher) >=
			1975
		);
	}
	return NonApplicable;
}

function type_isolation_plancher(
	ctx: Context,
	scope: Scope,
): enveloppe.common.TypeIsolation | NonApplicable {
	if (!ctx.get("enveloppe . pont thermique . isolation plancher", scope))
		return NonApplicable;

	let plancher:
		| enveloppe.plancherBas.PlancherBas
		| enveloppe.plancherHaut.PlancherHaut
		| NonApplicable;

	let type_isolation: enveloppe.common.TypeIsolation | null | NonApplicable =
		null;

	plancher = ctx.get("enveloppe . pont thermique . plancher bas", scope);
	if (estApplicable(plancher))
		type_isolation = ctx.get(
			"enveloppe . plancher bas . isolation . type",
			plancher,
		);

	plancher = ctx.get("enveloppe . pont thermique . plancher haut", scope);
	if (estApplicable(plancher))
		type_isolation = ctx.get(
			"enveloppe . plancher haut . isolation . type",
			plancher,
		);

	return type_isolation && estApplicable(type_isolation)
		? type_isolation
		: enveloppe.common.TypeIsolation.enum.ite;
}

function type_pose_menuiserie(
	ctx: Context,
	scope: Scope,
): enveloppe.common.TypePose | NonApplicable {
	const baie = ctx.get("enveloppe . pont thermique . baie", scope);
	const porte = ctx.get("enveloppe . pont thermique . porte", scope);

	if (estApplicable(baie)) return ctx.get("enveloppe . baie . type pose", baie);
	if (estApplicable(porte))
		return ctx.get("enveloppe . porte . type pose", porte);

	return NonApplicable;
}

function largeur_dormant(ctx: Context, scope: Scope): number | NonApplicable {
	const baie = ctx.get("enveloppe . pont thermique . baie", scope);
	const porte = ctx.get("enveloppe . pont thermique . porte", scope);

	if (estApplicable(baie)) {
		const double_fenetre = ctx.get("enveloppe . baie . double fenetre", baie);
		return double_fenetre
			? maximum(
					ctx.get("enveloppe . baie . largeur dormant", baie),
					ctx.get("enveloppe . baie . largeur dormant", double_fenetre),
				)
			: ctx.get("enveloppe . baie . largeur dormant", baie);
	}
	if (estApplicable(porte))
		return ctx.get("enveloppe . porte . largeur dormant", porte);

	return NonApplicable;
}

function retour_isolation(ctx: Context, scope: Scope): boolean | NonApplicable {
	const baie = ctx.get("enveloppe . pont thermique . baie", scope);
	const porte = ctx.get("enveloppe . pont thermique . porte", scope);

	if (estApplicable(baie))
		return ctx.get("enveloppe . baie . retour isolation", baie);
	if (estApplicable(porte))
		return ctx.get("enveloppe . porte . retour isolation", porte);

	return NonApplicable;
}

function mur(ctx: Context, scope: Scope): enveloppe.mur.Mur {
	return enveloppe.findMur(scope.liaison.mur_id, ctx.situation.enveloppe);
}

function plancher_bas(
	ctx: Context,
	scope: Scope,
): enveloppe.plancherBas.PlancherBas | NonApplicable {
	switch (scope.liaison.type) {
		case enveloppe.pontThermique.TypeLiaison.enum.plancher_bas_mur: {
			return enveloppe.findPlancherBas(
				scope.liaison.plancher_id,
				ctx.situation.enveloppe,
			);
		}
		default:
			return NonApplicable;
	}
}

function plancher_haut(
	ctx: Context,
	scope: Scope,
): enveloppe.plancherHaut.PlancherHaut | NonApplicable {
	switch (scope.liaison.type) {
		case enveloppe.pontThermique.TypeLiaison.enum.plancher_haut_mur: {
			return enveloppe.findPlancherHaut(
				scope.liaison.plancher_id,
				ctx.situation.enveloppe,
			);
		}
		default:
			return NonApplicable;
	}
}

function baie(ctx: Context, scope: Scope): enveloppe.baie.Baie | NonApplicable {
	switch (scope.liaison.type) {
		case enveloppe.pontThermique.TypeLiaison.enum.baie_mur: {
			return enveloppe.findBaie(
				scope.liaison.ouverture_id,
				ctx.situation.enveloppe,
			);
		}
		default:
			return NonApplicable;
	}
}

function porte(
	ctx: Context,
	scope: Scope,
): enveloppe.porte.Porte | NonApplicable {
	switch (scope.liaison.type) {
		case enveloppe.pontThermique.TypeLiaison.enum.porte_mur: {
			return enveloppe.findPorte(
				scope.liaison.ouverture_id,
				ctx.situation.enveloppe,
			);
		}
		default:
			return NonApplicable;
	}
}

export default {
	"enveloppe . pont thermique . pt": pt,
	"enveloppe . pont thermique . c": c,
	"enveloppe . pont thermique . kpt": kpt,
	"enveloppe . pont thermique . type": type,
	"enveloppe . pont thermique . longueur": longueur,
	"enveloppe . pont thermique . kpt saisi": kpt_saisi,
	"enveloppe . pont thermique . isolation mur": isolation_mur,
	"enveloppe . pont thermique . type isolation mur": type_isolation_mur,
	"enveloppe . pont thermique . isolation plancher": isolation_plancher,
	"enveloppe . pont thermique . type isolation plancher":
		type_isolation_plancher,
	"enveloppe . pont thermique . type pose menuiserie": type_pose_menuiserie,
	"enveloppe . pont thermique . largeur dormant": largeur_dormant,
	"enveloppe . pont thermique . retour isolation": retour_isolation,
	"enveloppe . pont thermique . mur": mur,
	"enveloppe . pont thermique . plancher bas": plancher_bas,
	"enveloppe . pont thermique . plancher haut": plancher_haut,
	"enveloppe . pont thermique . baie": baie,
	"enveloppe . pont thermique . porte": porte,
};
