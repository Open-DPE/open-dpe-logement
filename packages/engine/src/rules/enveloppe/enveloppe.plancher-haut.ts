import { type Context } from "../../core.js";
import { NonApplicable, enveloppe } from "../common.js";
import { estApplicable, valeurForfaitaire } from "../../mecanisms/index.js";
import * as paroi from "./enveloppe.paroi.js";

type Scope = enveloppe.plancherHaut.PlancherHaut;

function dp(ctx: Context, scope: Scope): number {
	const u = ctx.get("enveloppe . plancher haut . u", scope);
	const sdep = ctx.get("enveloppe . plancher haut . sdep", scope);
	const b = ctx.get("enveloppe . plancher haut . b", scope);
	return sdep * b * u;
}

function b(ctx: Context, scope: Scope): number {
	return paroi.b(ctx, {
		mitoyennete: scope.position.mitoyennete,
		bver: ctx.get("enveloppe . plancher haut . bver", scope),
		localNonChauffe: ctx.get(
			"enveloppe . plancher haut . local non chauffe",
			scope,
		),
	});
}

function bver(ctx: Context, scope: Scope): number | NonApplicable {
	const ets = ctx.get(
		"enveloppe . plancher haut . espace tampon solarise",
		scope,
	);
	return estApplicable(ets)
		? paroi.bver(ctx, {
				ets,
				isolation: ctx.get(
					"enveloppe . plancher haut . isolation . defaut",
					scope,
				),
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
	const u_saisi = ctx.get("enveloppe . plancher haut . u saisi", scope);
	if (u_saisi) return u_saisi;

	const u0 = ctx.get("enveloppe . plancher haut . u0", scope);
	const isolation = ctx.get("enveloppe . plancher haut . isolation", scope);
	if (isolation === false) return u0;

	const annee_construction = ctx.get(
		"enveloppe . plancher haut . annee construction",
		scope,
	);
	const annee_isolation = ctx.get(
		"enveloppe . plancher haut . isolation . annee installation",
		scope,
	);
	const epaisseur_isolation = ctx.get(
		"enveloppe . plancher haut . isolation . epaisseur",
		scope,
	);
	const resistance_isolation = ctx.get(
		"enveloppe . plancher haut . isolation . resistance",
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
			table: "enveloppe . plancher haut . u",
			valeur: "u",
			criteres: {
				zone_climatique: ctx.get("climat . zone climatique"),
				effet_joule: ctx.get("chauffage . effet joule"),
				configuration: ctx.get(
					"enveloppe . plancher haut . configuration",
					scope,
				),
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
	const u0_saisi = ctx.get("enveloppe . plancher haut . u0 saisi", scope);
	if (u0_saisi) return u0_saisi;

	const TypePlancherHaut = enveloppe.plancherHaut.TypePlancherHaut;
	switch (ctx.get("enveloppe . plancher haut . type", scope)) {
		case TypePlancherHaut.enum.plafond_avec_ou_sans_remplissage:
		case TypePlancherHaut.enum.plafond_entre_solives_metalliques:
			return 1.45;
		case TypePlancherHaut.enum.plafond_entre_solives_bois:
		case TypePlancherHaut.enum.bardeaux_et_remplissage:
			return 1.2;
		case TypePlancherHaut.enum.plafond_bois_sur_solives_bois:
			return 2;
		case TypePlancherHaut.enum.plafond_bois_sous_solives_bois:
			return 2.3;
		case TypePlancherHaut.enum.toiture_chaume:
			return 0.24;
		default:
			return 2.5;
	}
}

function surface(ctx: Context, scope: Scope): number {
	return scope.position.surface;
}

function mitoyennete(ctx: Context, scope: Scope): enveloppe.common.Mitoyennete {
	return scope.position.mitoyennete;
}

function configuration(
	ctx: Context,
	scope: Scope,
): enveloppe.plancherHaut.ConfigurationPlancherHaut {
	return scope.configuration;
}

function type(
	ctx: Context,
	scope: Scope,
): enveloppe.plancherHaut.TypePlancherHaut | null {
	return scope.type;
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
	return (
		ctx.get("enveloppe . plancher haut . annee construction", scope) >= 1975
	);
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
	"enveloppe . plancher haut . dp": dp,
	"enveloppe . plancher haut . sdep": sdep,
	"enveloppe . plancher haut . b": b,
	"enveloppe . plancher haut . bver": bver,
	"enveloppe . plancher haut . u": u,
	"enveloppe . plancher haut . u0": u0,
	"enveloppe . plancher haut . u0 saisi": u0_saisi,
	"enveloppe . plancher haut . u saisi": u_saisi,
	"enveloppe . plancher haut . surface": surface,
	"enveloppe . plancher haut . mitoyennete": mitoyennete,
	"enveloppe . plancher haut . type": type,
	"enveloppe . plancher haut . configuration": configuration,
	"enveloppe . plancher haut . isolation": isolation,
	"enveloppe . plancher haut . isolation . defaut": isolation_defaut,
	"enveloppe . plancher haut . isolation . annee installation": annee_isolation,
	"enveloppe . plancher haut . isolation . type": type_isolation,
	"enveloppe . plancher haut . isolation . epaisseur": epaisseur_isolation,
	"enveloppe . plancher haut . isolation . resistance": resistance_isolation,
	"enveloppe . plancher haut . annee renovation": annee_renovation,
	"enveloppe . plancher haut . annee construction": annee_construction,
	"enveloppe . plancher haut . local non chauffe": local_non_chauffe,
	"enveloppe . plancher haut . espace tampon solarise": espace_tampon_solarise,
};
