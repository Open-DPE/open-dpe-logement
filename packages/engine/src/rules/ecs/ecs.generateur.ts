import { type Context } from "../../core.js";
import * as guards from "./ecs.generateur.types.js";
import { type ParMois, NonApplicable, chauffage, ecs } from "../common.js";

import {
	maximum,
	pourChaqueMois,
	sommeDeChaqueMois,
	valeurForfaitaire,
} from "../../mecanisms/index.js";

import pac from "./ecs.generateur.pac.js";
import combustion from "./ecs.generateur.combustion.js";

function pn(ctx: Context, scope: guards.Generateur): number {
	return (
		ctx.get("ecs . generateur . pn saisi", scope) ||
		ctx.get("ecs . generateur . pdim", scope)
	);
}

function pn_saisi(ctx: Context, scope: guards.Generateur): number | null {
	return scope.signaletique.pn;
}

function pdim(ctx: Context, scope: guards.Generateur): number {
	const generateur_mixte = ctx.get(
		"ecs . generateur . generateur mixte",
		scope,
	);
	return generateur_mixte
		? maximum(
				ctx.get("chauffage . generateur . pch", generateur_mixte),
				ctx.get("ecs . generateur . pecs", scope),
			)
		: ctx.get("ecs . generateur . pdim", scope);
}

function pecs(ctx: Context, scope: guards.Generateur): number {
	const pn_saisi = ctx.get("ecs . generateur . pn saisi", scope);
	if (pn_saisi) return pn_saisi;

	const vs = ctx.get("ecs . generateur . vs", scope);
	switch (true) {
		case vs === 0:
			return 21;
		case vs <= 20:
			return 21 - 0.8 * vs;
		case vs <= 150:
			return 5 - 1.751 * ((vs - 20) / 65);
		default:
			return (7.14 * vs + 428) / 1000;
	}
}

function vs(ctx: Context, scope: guards.Generateur): number {
	switch (scope.type) {
		case null:
			return ctx.get("batiment . logements") * 50;
		default:
			return scope.signaletique.volume_stockage ?? 0;
	}
}

function paux(ctx: Context, scope: guards.Generateur): number {
	if (ctx.get("ecs . generateur . multi batiment", scope)) return 0;
	if (ctx.get("ecs . generateur . generateur mixte", scope)) return 0;

	if (
		guards.estChaudiereBois(scope) &&
		ctx.get("ecs . generateur . ventouse", scope)
	) {
		const pn = ctx.get("ecs . generateur . pn", scope);
		return 73.3 + 10.5 * (pn > 70 ? 70 : pn);
	}

	if (guards.estChaudiereCombustion(scope)) {
		const pn = ctx.get("ecs . generateur . pn", scope);
		return 20 + 1.6 * (pn > 400 ? 400 : pn);
	}

	return 0;
}

function qgw(ctx: Context, scope: guards.Generateur): number {
	const vs = ctx.get("ecs . generateur . vs", scope);
	if (vs === 0) return 0;

	switch (ctx.get("ecs . generateur . energie", scope)) {
		case ecs.generateur.EnergieEcs.enum.electricite: {
			const cr = ctx.get("ecs . generateur . cr", scope);
			return 8592 * (45 / 24) * vs * cr;
		}
		default:
			return 67662 * vs ** 0.55;
	}
}

function qgw_rec(ctx: Context, scope: guards.Generateur): number {
	return sommeDeChaqueMois(ctx.get("ecs . generateur . qgw rec . j", scope));
}

function qgw_rec_j(ctx: Context, scope: guards.Generateur): ParMois<number> {
	const nref = ctx.get("chauffage . nref");
	const qgw = ctx.get("ecs . generateur . qgw", scope);
	return pourChaqueMois((m) =>
		ctx.get("ecs . generateur . volume chauffe", scope)
			? 0.48 * nref[m] * (qgw / 8760)
			: 0,
	);
}

function qgen(ctx: Context, scope: guards.Generateur): number {
	if (ctx.get("ecs . generateur . generateur mixte", scope)) return 0;
	if (!guards.estGenerateurCombustion(scope)) return 0;
	const cper = ctx.get("ecs . generateur . cper", scope);
	const qp0 = ctx.get("ecs . generateur . qp0", scope) * 1000;
	return 0.48 * cper * qp0;
}

function qgen_rec(ctx: Context, scope: guards.Generateur): number {
	return sommeDeChaqueMois(ctx.get("ecs . generateur . qgen rec . j", scope));
}

function qgen_rec_j(ctx: Context, scope: guards.Generateur): ParMois<number> {
	const qgen = ctx.get("ecs . qgen");
	const nref = ctx.get("chauffage . nref");
	return pourChaqueMois((mois) => {
		return ctx.get("ecs . generateur . volume chauffe", scope)
			? qgen * (nref[mois] * (1790 / 8760))
			: 0;
	});
}

function cr(ctx: Context, scope: guards.Generateur): number {
	const vs = ctx.get("ecs . generateur . vs", scope);
	return vs
		? valeurForfaitaire({
				ctx: ctx,
				table: "ecs . cr",
				valeur: "cr",
				criteres: {
					type: ctx.get("ecs . generateur . type", scope),
					energie: ctx.get("ecs . generateur . energie", scope),
					ballon_vertical: ctx.get("ecs . generateur . ballon vertical", scope),
					label: ctx.get("ecs . generateur . label", scope),
					volume_stockage: vs,
				},
			})
		: 0;
}

function type(ctx: Context, scope: guards.Generateur): ecs.generateur.Type {
	return scope.type ?? ecs.generateur.Type.enum.chaudiere;
}

function energie(
	ctx: Context,
	scope: guards.Generateur,
): ecs.generateur.EnergieEcs {
	return scope.energie ?? ecs.generateur.EnergieEcs.enum.fioul;
}

function bienergie(
	ctx: Context,
	scope: guards.Generateur,
): ecs.generateur.Bienergie | null {
	return scope.bienergie;
}

function annee_installation(ctx: Context, scope: guards.Generateur): number {
	return scope.annee_installation ?? ctx.get("batiment . annee construction");
}

function collectif(ctx: Context, scope: guards.Generateur): boolean {
	return scope.position.generateur_collectif;
}

function multi_batiment(ctx: Context, scope: guards.Generateur): boolean {
	return scope.position.generateur_multi_batiment;
}

function volume_chauffe(ctx: Context, scope: guards.Generateur): boolean {
	return scope.position.position_volume_chauffe;
}

function reseau_chaleur(
	ctx: Context,
	scope: guards.Generateur,
): string | null | NonApplicable {
	switch (scope.type) {
		case ecs.generateur.Type.enum.reseau_chaleur:
			return scope.position.reseau_chaleur_id;
		default:
			return NonApplicable;
	}
}

function ballon_vertical(ctx: Context, scope: guards.Generateur): boolean {
	return scope.signaletique.ballon_vertical ?? true;
}

function label(
	ctx: Context,
	scope: guards.Generateur,
): ecs.generateur.Label | null {
	return scope.signaletique.label;
}

function generateur_mixte(
	ctx: Context,
	scope: guards.Generateur,
): chauffage.generateur.Generateur | null {
	return scope.position.generateur_mixte_id
		? chauffage.findGenerateur(
				scope.position.generateur_mixte_id,
				ctx.situation.chauffage,
			)
		: null;
}

function systemes(
	ctx: Context,
	scope: guards.Generateur,
): Array<{
	systeme: ecs.systeme.Systeme;
	generateur: ecs.generateur.Generateur;
	installation: ecs.installation.Installation;
}> {
	return ctx.get("ecs . systemes").filter((s) => s.generateur.id === scope.id);
}

export default {
	"ecs . generateur . pn": pn,
	"ecs . generateur . pn saisi": pn_saisi,
	"ecs . generateur . pdim": pdim,
	"ecs . generateur . pecs": pecs,
	"ecs . generateur . paux": paux,
	"ecs . generateur . qgw": qgw,
	"ecs . generateur . qgw rec": qgw_rec,
	"ecs . generateur . qgw rec . j": qgw_rec_j,
	"ecs . generateur . qgen": qgen,
	"ecs . generateur . qgen rec": qgen_rec,
	"ecs . generateur . qgen rec . j": qgen_rec_j,
	"ecs . generateur . cr": cr,
	"ecs . generateur . type": type,
	"ecs . generateur . energie": energie,
	"ecs . generateur . bienergie": bienergie,
	"ecs . generateur . reseau chaleur": reseau_chaleur,
	"ecs . generateur . annee installation": annee_installation,
	"ecs . generateur . collectif": collectif,
	"ecs . generateur . multi batiment": multi_batiment,
	"ecs . generateur . volume chauffe": volume_chauffe,
	"ecs . generateur . vs": vs,
	"ecs . generateur . ballon vertical": ballon_vertical,
	"ecs . generateur . label": label,
	"ecs . generateur . generateur mixte": generateur_mixte,
	"ecs . generateur . systemes": systemes,
	...pac,
	...combustion,
};
