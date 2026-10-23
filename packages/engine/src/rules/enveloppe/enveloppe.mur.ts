import { type Context } from "../../core.js";
import { NonApplicable, enveloppe } from "../common.js";
import * as paroi from "./enveloppe.paroi.js";
import {
	estApplicable,
	somme,
	valeurForfaitaire,
} from "../../mecanisms/index.js";

type Scope = enveloppe.mur.Mur;

function dp(ctx: Context, scope: Scope): number {
	const u = ctx.get("enveloppe . mur . u", scope);
	const sdep = ctx.get("enveloppe . mur . sdep", scope);
	const b = ctx.get("enveloppe . mur . b", scope);
	return sdep * b * u;
}

function b(ctx: Context, scope: Scope): number {
	return paroi.b(ctx, {
		mitoyennete: scope.position.mitoyennete,
		bver: ctx.get("enveloppe . mur . bver", scope),
		localNonChauffe: ctx.get("enveloppe . mur . local non chauffe", scope),
	});
}

function bver(ctx: Context, scope: Scope): number | NonApplicable {
	const ets = ctx.get("enveloppe . mur . espace tampon solarise", scope);
	return estApplicable(ets)
		? paroi.bver(ctx, {
				ets,
				isolation: ctx.get("enveloppe . mur . isolation . defaut", scope),
			})
		: NonApplicable;
}

function sdep(ctx: Context, scope: Scope): number {
	switch (scope.position.mitoyennete) {
		case enveloppe.common.Mitoyennete.enum.local_residentiel:
			return 0;
		default:
			return scope.position.surface;
	}
}

function u(ctx: Context, scope: Scope): number {
	const u_saisi = ctx.get("enveloppe . mur . u saisi", scope);
	if (u_saisi) return u_saisi;

	const u0 = ctx.get("enveloppe . mur . u0", scope);
	const isolation = ctx.get("enveloppe . mur . isolation", scope);
	if (isolation === false) return u0;

	const annee_construction = ctx.get(
		"enveloppe . mur . annee construction",
		scope,
	);
	const annee_isolation = ctx.get(
		"enveloppe . mur . isolation . annee installation",
		scope,
	);
	const epaisseur_isolation = ctx.get(
		"enveloppe . mur . isolation . epaisseur",
		scope,
	);
	const resistance_isolation = ctx.get(
		"enveloppe . mur . isolation . resistance",
		scope,
	);

	if (isolation && estApplicable(resistance_isolation) && resistance_isolation)
		return 1 / (1 / u0 + resistance_isolation);
	if (isolation && estApplicable(epaisseur_isolation) && epaisseur_isolation)
		return 1 / (1 / u0 + epaisseur_isolation / 1000 / 0.04);

	return Math.min(
		u0,
		valeurForfaitaire({
			ctx: ctx,
			table: "enveloppe . mur . u",
			valeur: "u",
			criteres: {
				zone_climatique: ctx.get("climat . zone climatique"),
				effet_joule: ctx.get("chauffage . effet joule"),
				annee_construction_isolation:
					annee_isolation && estApplicable(annee_isolation)
						? annee_isolation
						: annee_construction <= 1974
							? 1976
							: annee_construction,
			},
		}),
	);
}

function u0(ctx: Context, scope: Scope): number {
	const u0_saisi = ctx.get("enveloppe . mur . u0 saisi", scope);
	if (u0_saisi) return u0_saisi;

	const u0_composants = ctx.get("enveloppe . mur . u0 . composants", scope);
	const r_enduit_isolant = ctx.get(
		"enveloppe . mur . u0 . resistance enduit isolant",
		scope,
	);
	const r_doublage = ctx.get(
		"enveloppe . mur . u0 . resistance doublage",
		scope,
	);

	const u0 = 1 / (1 / u0_composants + r_enduit_isolant + r_doublage);
	return Math.min(u0, 2.5);
}

function u0_composants(ctx: Context, scope: Scope): number {
	return (
		somme(
			...ctx
				.get("enveloppe . mur . composants", scope)
				.map((i) => 1 / ctx.get("enveloppe . mur . composant . u0", i)),
		) || 2.5
	);
}

function r_enduit_isolant(ctx: Context, scope: Scope): number {
	const paroi_ancienne = ctx.get("enveloppe . mur . paroi ancienne", scope);
	const enduit_isolant = ctx.get("enveloppe . mur . enduit isolant", scope);
	return paroi_ancienne && enduit_isolant ? 0.7 : 0;
}

function r_doublage(ctx: Context, scope: Scope): number {
	switch (ctx.get("enveloppe . mur . doublage", scope)) {
		case enveloppe.mur.Doublage.enum.indetermine:
		case enveloppe.mur.Doublage.enum.lame_air_inferieur_15mm:
			return 0.1;
		case enveloppe.mur.Doublage.enum.lame_air_superieur_15mm:
		case enveloppe.mur.Doublage.enum.materiaux_connu:
			return 0.21;
		default:
			return 0;
	}
}

function paroi_ancienne(ctx: Context, scope: Scope): boolean {
	return ctx
		.get("enveloppe . mur . composants", scope)
		.some((i) => ctx.get("enveloppe . mur . composant . materiau ancien", i));
}

function surface(ctx: Context, scope: Scope): number {
	return scope.position.surface;
}

function mitoyennete(ctx: Context, scope: Scope): enveloppe.common.Mitoyennete {
	return scope.position.mitoyennete;
}

function doublage(ctx: Context, scope: Scope): enveloppe.mur.Doublage | null {
	return scope.doublage;
}

function enduit_isolant(ctx: Context, scope: Scope): boolean {
	return scope.enduit_isolant ?? false;
}

function composants(
	ctx: Context,
	scope: Scope,
): Array<{
	mur: enveloppe.mur.Mur;
	composant: enveloppe.mur.Composant;
}> {
	return scope.composants.map((composant) => ({
		mur: scope,
		composant: composant,
	}));
}

function u0_saisi(ctx: Context, scope: Scope): number | null {
	return scope.u0;
}

function u_saisi(ctx: Context, scope: Scope): number | null {
	return scope.u;
}

function isolation(ctx: Context, scope: Scope): boolean | null {
	return scope.isolation.etat;
}

function isolation_defaut(ctx: Context, scope: Scope): boolean {
	return ctx.get("enveloppe . mur . annee construction", scope) >= 1975;
}

function annee_isolation(
	ctx: Context,
	scope: Scope,
): number | null | NonApplicable {
	return scope.isolation.etat
		? scope.isolation.annee_installation
		: NonApplicable;
}

function type_isolation(
	ctx: Context,
	scope: Scope,
): enveloppe.common.TypeIsolation | null | NonApplicable {
	return scope.isolation.etat ? scope.isolation.type : NonApplicable;
}

function epaisseur_isolation(
	ctx: Context,
	scope: Scope,
): number | null | NonApplicable {
	return scope.isolation.etat ? scope.isolation.epaisseur : NonApplicable;
}

function resistance_isolation(
	ctx: Context,
	scope: Scope,
): number | null | NonApplicable {
	return scope.isolation.etat
		? scope.isolation.resistance_thermique
		: NonApplicable;
}

function annee_renovation(ctx: Context, scope: Scope): number | null {
	return scope.annee_renovation;
}

function annee_construction(ctx: Context, scope: Scope): number {
	return (
		scope.annee_renovation ??
		scope.annee_construction ??
		ctx.situation.batiment.annee_construction
	);
}

function local_non_chauffe(
	ctx: Context,
	scope: Scope,
): enveloppe.localNonChauffe.LocalNonChauffeAutre | NonApplicable {
	if (
		scope.position.mitoyennete !==
		enveloppe.common.Mitoyennete.enum.local_non_chauffe
	)
		return NonApplicable;

	const localNonChauffe = enveloppe.findLocalNonChauffe(
		scope.position.local_non_chauffe_id,
		ctx.situation.enveloppe,
	);
	switch (localNonChauffe.type) {
		case enveloppe.localNonChauffe.TypeLocalNonChauffe.enum
			.espace_tampon_solarise:
			return NonApplicable;
		default:
			return localNonChauffe;
	}
}

function espace_tampon_solarise(
	ctx: Context,
	scope: Scope,
): enveloppe.localNonChauffe.EspaceTamponSolarise | NonApplicable {
	if (
		scope.position.mitoyennete !==
		enveloppe.common.Mitoyennete.enum.local_non_chauffe
	)
		return NonApplicable;

	const localNonChauffe = enveloppe.findLocalNonChauffe(
		scope.position.local_non_chauffe_id,
		ctx.situation.enveloppe,
	);
	switch (localNonChauffe.type) {
		case enveloppe.localNonChauffe.TypeLocalNonChauffe.enum
			.espace_tampon_solarise:
			return localNonChauffe;
		default:
			return NonApplicable;
	}
}

export default {
	"enveloppe . mur . dp": dp,
	"enveloppe . mur . sdep": sdep,
	"enveloppe . mur . b": b,
	"enveloppe . mur . bver": bver,
	"enveloppe . mur . u": u,
	"enveloppe . mur . u0": u0,
	"enveloppe . mur . u0 . composants": u0_composants,
	"enveloppe . mur . u0 . resistance enduit isolant": r_enduit_isolant,
	"enveloppe . mur . u0 . resistance doublage": r_doublage,
	"enveloppe . mur . paroi ancienne": paroi_ancienne,
	"enveloppe . mur . u0 saisi": u0_saisi,
	"enveloppe . mur . u saisi": u_saisi,
	"enveloppe . mur . surface": surface,
	"enveloppe . mur . mitoyennete": mitoyennete,
	"enveloppe . mur . doublage": doublage,
	"enveloppe . mur . enduit isolant": enduit_isolant,
	"enveloppe . mur . composants": composants,
	"enveloppe . mur . isolation": isolation,
	"enveloppe . mur . isolation . defaut": isolation_defaut,
	"enveloppe . mur . isolation . annee installation": annee_isolation,
	"enveloppe . mur . isolation . type": type_isolation,
	"enveloppe . mur . isolation . epaisseur": epaisseur_isolation,
	"enveloppe . mur . isolation . resistance": resistance_isolation,
	"enveloppe . mur . annee renovation": annee_renovation,
	"enveloppe . mur . annee construction": annee_construction,
	"enveloppe . mur . local non chauffe": local_non_chauffe,
	"enveloppe . mur . espace tampon solarise": espace_tampon_solarise,
};
