import { type Context } from "../../core.js";
import { enveloppe } from "../common.js";
import { somme, valeurForfaitaire } from "../../mecanisms/index.js";
import paroi from "./enveloppe.local-non-chauffe.paroi.js";
import baie from "./enveloppe.local-non-chauffe.baie.js";

type Scope = enveloppe.localNonChauffe.LocalNonChauffeAutre;

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/45
 */
function b(ctx: Context, scope: Scope): number {
	const aue = ctx.get("enveloppe . local non chauffe . aue", scope);
	const aiu = ctx.get("enveloppe . local non chauffe . aiu", scope);
	return valeurForfaitaire({
		ctx: ctx,
		table: "enveloppe . local non chauffe . b",
		valeur: "b",
		criteres: {
			aiu_aue: aue ? aiu / aue : 0,
			isolation_aue: ctx.get(
				"enveloppe . local non chauffe . isolation aue",
				scope,
			),
			isolation_aiu: ctx.get(
				"enveloppe . local non chauffe . isolation aiu",
				scope,
			),
			uvue: ctx.get("enveloppe . local non chauffe . uvue", scope),
		},
	});
}

function uvue(ctx: Context, scope: Scope): number {
	const enums = enveloppe.localNonChauffe.TypeLocalNonChauffe.enum;
	switch (scope.type) {
		case enums.garage:
		case enums.garage_collectif:
		case enums.cellier:
		case enums.comble_faiblement_ventile:
		case enums.circulation_avec_bouche_ou_gaine_desenfumage_ouverte:
		case enums.hall_entree_sans_fermeture_automatique:
		case enums.autres:
			return 3;
		case enums.comble_tres_faiblement_ventile:
		case enums.circulation_avec_ouverture_exterieure:
		case enums.hall_entree_avec_fermeture_automatique:
			return 0.3;
		case enums.comble_fortement_ventile:
			return 9;
		case enums.circulation_sans_ouverture_exterieure:
			return 0;
	}
}

function aue(ctx: Context, scope: Scope): number {
	return somme(
		...ctx
			.get("enveloppe . local non chauffe . parois", scope)
			.map((i) => ctx.get("enveloppe . local non chauffe . paroi . aue", i)),
		...ctx
			.get("enveloppe . local non chauffe . baies", scope)
			.map((i) => ctx.get("enveloppe . local non chauffe . baie . aue", i)),
	);
}

function aue_isole(ctx: Context, scope: Scope): number {
	return somme(
		...ctx
			.get("enveloppe . local non chauffe . parois", scope)
			.map((i) =>
				ctx.get("enveloppe . local non chauffe . paroi . isolation", i)
					? ctx.get("enveloppe . local non chauffe . paroi . aue", i)
					: 0,
			),
		...ctx
			.get("enveloppe . local non chauffe . baies", scope)
			.map((i) =>
				ctx.get("enveloppe . local non chauffe . baie . isolation", i)
					? ctx.get("enveloppe . local non chauffe . baie . aue", i)
					: 0,
			),
	);
}

function isolation_aue(ctx: Context, scope: Scope): boolean {
	const aue = ctx.get("enveloppe . local non chauffe . aue", scope);
	const aue_isole = ctx.get(
		"enveloppe . local non chauffe . aue . isole",
		scope,
	);
	return aue_isole > aue / 2;
}

function aiu(ctx: Context, scope: Scope): number {
	return somme(
		0,
		...ctx
			.get("enveloppe . local non chauffe . baies", scope)
			.map((i) => ctx.get("enveloppe . local non chauffe . baie . aiu", i)),
		...ctx
			.get("enveloppe . local non chauffe . parois", scope)
			.map((i) => ctx.get("enveloppe . local non chauffe . paroi . aiu", i)),
		...ctx
			.get("enveloppe . local non chauffe . baies mitoyennes", scope)
			.map((i) =>
				ctx.get("enveloppe . baie . est double fenetre", i)
					? 0
					: ctx.get("enveloppe . baie . surface", i),
			),
		...ctx
			.get("enveloppe . local non chauffe . murs mitoyens", scope)
			.map((i) => ctx.get("enveloppe . mur . surface", i)),
		...ctx
			.get("enveloppe . local non chauffe . planchers bas mitoyens", scope)
			.map((i) => ctx.get("enveloppe . plancher bas . surface", i)),
		...ctx
			.get("enveloppe . local non chauffe . planchers hauts mitoyens", scope)
			.map((i) => ctx.get("enveloppe . plancher haut . surface", i)),
		...ctx
			.get("enveloppe . local non chauffe . portes mitoyennes", scope)
			.map((i) => ctx.get("enveloppe . porte . surface", i)),
	);
}

function aiu_isole(ctx: Context, scope: Scope): number {
	return somme(
		0,
		...ctx
			.get("enveloppe . local non chauffe . baies", scope)
			.map((i) =>
				ctx.get("enveloppe . local non chauffe . baie . isolation", i)
					? ctx.get("enveloppe . local non chauffe . baie . aiu", i)
					: 0,
			),
		...ctx
			.get("enveloppe . local non chauffe . parois", scope)
			.map((i) =>
				ctx.get("enveloppe . local non chauffe . paroi . isolation", i)
					? ctx.get("enveloppe . local non chauffe . paroi . aiu", i)
					: 0,
			),
		...ctx
			.get("enveloppe . local non chauffe . baies mitoyennes", scope)
			.map((i) =>
				ctx.get("enveloppe . baie . isolation", i)
					? ctx.get("enveloppe . baie . est double fenetre", i)
						? 0
						: ctx.get("enveloppe . baie . surface", i)
					: 0,
			),
		...ctx
			.get("enveloppe . local non chauffe . murs mitoyens", scope)
			.map((i) =>
				ctx.get("enveloppe . mur . isolation . defaut", i)
					? ctx.get("enveloppe . mur . surface", i)
					: 0,
			),
		...ctx
			.get("enveloppe . local non chauffe . planchers bas mitoyens", scope)
			.map((i) =>
				ctx.get("enveloppe . plancher bas . isolation . defaut", i)
					? ctx.get("enveloppe . plancher bas . surface", i)
					: 0,
			),
		...ctx
			.get("enveloppe . local non chauffe . planchers hauts mitoyens", scope)
			.map((i) =>
				ctx.get("enveloppe . plancher haut . isolation . defaut", i)
					? ctx.get("enveloppe . plancher haut . surface", i)
					: 0,
			),
	);
}

function isolation_aiu(ctx: Context, scope: Scope): boolean {
	const aiu = ctx.get("enveloppe . local non chauffe . aiu", scope);
	const aiu_isole = ctx.get(
		"enveloppe . local non chauffe . aiu . isole",
		scope,
	);
	return aiu_isole > aiu / 2;
}

function baies(
	ctx: Context,
	scope: Scope,
): Array<enveloppe.localNonChauffe.baie.Baie> {
	return scope.baies;
}

function parois(
	ctx: Context,
	scope: Scope,
): Array<enveloppe.localNonChauffe.paroi.Paroi> {
	return scope.parois;
}

function baies_mitoyennes(
	ctx: Context,
	scope: Scope,
): Array<enveloppe.baie.Baie> {
	return ctx.situation.enveloppe.baies.filter(
		(i) => i.position.local_non_chauffe_id === scope.id,
	);
}

function murs_mitoyens(ctx: Context, scope: Scope): Array<enveloppe.mur.Mur> {
	return ctx.situation.enveloppe.murs.filter(
		(i) => i.position.local_non_chauffe_id === scope.id,
	);
}

function planchers_bas_mitoyens(
	ctx: Context,
	scope: Scope,
): Array<enveloppe.plancherBas.PlancherBas> {
	return ctx.situation.enveloppe.planchers_bas.filter(
		(i) => i.position.local_non_chauffe_id === scope.id,
	);
}

function planchers_hauts_mitoyens(
	ctx: Context,
	scope: Scope,
): Array<enveloppe.plancherHaut.PlancherHaut> {
	return ctx.situation.enveloppe.planchers_hauts.filter(
		(i) => i.position.local_non_chauffe_id === scope.id,
	);
}

function portes_mitoyennes(
	ctx: Context,
	scope: Scope,
): Array<enveloppe.porte.Porte> {
	return ctx.situation.enveloppe.portes.filter(
		(i) => i.position.local_non_chauffe_id === scope.id,
	);
}

export default {
	"enveloppe . local non chauffe . b": b,
	"enveloppe . local non chauffe . aiu": aiu,
	"enveloppe . local non chauffe . aiu . isole": aiu_isole,
	"enveloppe . local non chauffe . isolation aiu": isolation_aiu,
	"enveloppe . local non chauffe . aue": aue,
	"enveloppe . local non chauffe . aue . isole": aue_isole,
	"enveloppe . local non chauffe . isolation aue": isolation_aue,
	"enveloppe . local non chauffe . uvue": uvue,
	"enveloppe . local non chauffe . baies": baies,
	"enveloppe . local non chauffe . parois": parois,
	"enveloppe . local non chauffe . baies mitoyennes": baies_mitoyennes,
	"enveloppe . local non chauffe . murs mitoyens": murs_mitoyens,
	"enveloppe . local non chauffe . planchers bas mitoyens":
		planchers_bas_mitoyens,
	"enveloppe . local non chauffe . planchers hauts mitoyens":
		planchers_hauts_mitoyens,
	"enveloppe . local non chauffe . portes mitoyennes": portes_mitoyennes,
	...paroi,
	...baie,
};
