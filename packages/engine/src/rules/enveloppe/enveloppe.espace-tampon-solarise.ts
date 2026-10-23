import { type Context } from "../../core.js";
import { type ParMois, NonApplicable, common, enveloppe } from "../common.js";
import baie from "./enveloppe.espace-tampon-solarise.baie.js";

import {
	estApplicable,
	moyenne,
	pourChaqueMois,
	sommeDeChaqueMois,
	sommePourChaqueMois,
} from "../../mecanisms/index.js";

type Scope = enveloppe.localNonChauffe.EspaceTamponSolarise;

function b(ctx: Context, scope: Scope): number {
	return moyenne(
		...ctx
			.get("enveloppe . espace tampon solarise . baies mitoyennes", scope)
			.map((i) => ctx.get("enveloppe . baie . bver", i)),
		...ctx
			.get("enveloppe . espace tampon solarise . murs mitoyens", scope)
			.map((i) => ctx.get("enveloppe . mur . bver", i)),
		...ctx
			.get(
				"enveloppe . espace tampon solarise . planchers hauts mitoyens",
				scope,
			)
			.map((i) => ctx.get("enveloppe . plancher haut . bver", i)),
		...ctx
			.get("enveloppe . espace tampon solarise . planchers bas mitoyens", scope)
			.map((i) => ctx.get("enveloppe . plancher bas . bver", i)),
		...ctx
			.get("enveloppe . espace tampon solarise . portes mitoyennes", scope)
			.map((i) => ctx.get("enveloppe . porte . bver", i)),
	);
}

function sse(ctx: Context, scope: Scope): number | NonApplicable {
	const sse = ctx.get("enveloppe . espace tampon solarise . sse . j", scope);
	return estApplicable(sse) ? sommeDeChaqueMois(sse) : NonApplicable;
}

/**
 * @see https://github.com/dpe-audit/dpe-logement/discussions/48
 */
function sse_j(ctx: Context, scope: Scope): ParMois<number> {
	const b = ctx.get("enveloppe . espace tampon solarise . b", scope);
	const ssd = ctx.get("enveloppe . espace tampon solarise . ssd . j", scope);
	const sst = ctx.get("enveloppe . espace tampon solarise . sst . j", scope);
	return pourChaqueMois((m) => (sst[m] - ssd[m]) * b);
}

function ssd(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(
		ctx.get("enveloppe . espace tampon solarise . ssd . j", scope),
	);
}

function ssd_j(ctx: Context, scope: Scope): ParMois<number> {
	return sommePourChaqueMois(
		...ctx
			.get("enveloppe . espace tampon solarise . baies mitoyennes", scope)
			.map((baie) => ctx.get("enveloppe . baie . sse . j", baie)),
	);
}

function sst(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(
		ctx.get("enveloppe . espace tampon solarise . sst . j", scope),
	);
}

function sst_j(ctx: Context, scope: Scope): ParMois<number> {
	return sommePourChaqueMois(
		...ctx
			.get("enveloppe . espace tampon solarise . baies", scope)
			.map((baie) =>
				ctx.get("enveloppe . espace tampon solarise . baie . sst . j", baie),
			),
	);
}

function t(ctx: Context, scope: Scope): number {
	if (
		scope.type !==
		enveloppe.localNonChauffe.TypeLocalNonChauffe.enum.espace_tampon_solarise
	)
		return 0;

	const baies = scope.baies.filter(
		({ position }) =>
			position.mitoyennete === enveloppe.common.Mitoyennete.enum.exterieur,
	);

	const s = baies.reduce((acc, baie) => acc + baie.position.surface, 0);
	const w = baies.reduce((s, i) => {
		const t = ctx.get("enveloppe . espace tampon solarise . baie . t", i);
		return s + i.position.surface * t;
	}, 0);
	return s > 0 ? w / s : 0;
}

function orientations(
	ctx: Context,
	scope: Scope,
): Array<common.OrientationCardinale> {
	const baies = scope.baies.filter(
		({ position }) =>
			position.mitoyennete === enveloppe.common.Mitoyennete.enum.exterieur,
	);

	const parOrientation = new Map<common.OrientationCardinale, number>();

	for (const baie of baies) {
		if (
			baie.position.orientation ===
			enveloppe.common.OrientationParoi.enum.horizontale
		)
			continue;

		const current = parOrientation.get(baie.position.orientation) ?? 0;
		parOrientation.set(
			baie.position.orientation,
			current + baie.position.surface,
		);
	}

	if (parOrientation.size === 0) return [];

	const maxAue = Math.max(...parOrientation.values());
	return [...parOrientation.entries()]
		.filter(([, aue]) => aue === maxAue)
		.map(([orientation]) => orientation);
}

function baies(
	ctx: Context,
	scope: Scope,
): Array<enveloppe.localNonChauffe.baie.Baie> {
	return scope.baies;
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
	"enveloppe . espace tampon solarise . b": b,
	"enveloppe . espace tampon solarise . sse": sse,
	"enveloppe . espace tampon solarise . sse . j": sse_j,
	"enveloppe . espace tampon solarise . ssd": ssd,
	"enveloppe . espace tampon solarise . ssd . j": ssd_j,
	"enveloppe . espace tampon solarise . sst": sst,
	"enveloppe . espace tampon solarise . sst . j": sst_j,
	"enveloppe . espace tampon solarise . t": t,
	"enveloppe . espace tampon solarise . orientations": orientations,
	"enveloppe . espace tampon solarise . baies": baies,
	"enveloppe . espace tampon solarise . baies mitoyennes": baies_mitoyennes,
	"enveloppe . espace tampon solarise . murs mitoyens": murs_mitoyens,
	"enveloppe . espace tampon solarise . planchers bas mitoyens":
		planchers_bas_mitoyens,
	"enveloppe . espace tampon solarise . planchers hauts mitoyens":
		planchers_hauts_mitoyens,
	"enveloppe . espace tampon solarise . portes mitoyennes": portes_mitoyennes,
	...baie,
};
