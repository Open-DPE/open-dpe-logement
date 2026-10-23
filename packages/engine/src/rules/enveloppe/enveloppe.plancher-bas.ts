import { type Context } from "../../core.js";
import { NonApplicable, enveloppe } from "../common.js";
import * as paroi from "./enveloppe.paroi.js";
import {
	estApplicable,
	interpolation,
	valeurForfaitaire,
	valeursForfaitaires,
} from "../../mecanisms/index.js";

type Scope = enveloppe.plancherBas.PlancherBas;

function dp(ctx: Context, scope: Scope): number {
	const u = ctx.get("enveloppe . plancher bas . u", scope);
	const sdep = ctx.get("enveloppe . plancher bas . sdep", scope);
	const b = ctx.get("enveloppe . plancher bas . b", scope);
	return sdep * b * u;
}

function b(ctx: Context, scope: Scope): number {
	return paroi.b(ctx, {
		mitoyennete: scope.position.mitoyennete,
		bver: ctx.get("enveloppe . plancher bas . bver", scope),
		localNonChauffe: ctx.get(
			"enveloppe . plancher bas . local non chauffe",
			scope,
		),
	});
}

function bver(ctx: Context, scope: Scope): number | NonApplicable {
	const ets = ctx.get(
		"enveloppe . plancher bas . espace tampon solarise",
		scope,
	);
	return estApplicable(ets)
		? paroi.bver(ctx, {
				ets,
				isolation: ctx.get(
					"enveloppe . plancher bas . isolation . defaut",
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
	const ue = ctx.get("enveloppe . plancher bas . ue", scope);
	const uint = ctx.get("enveloppe . plancher bas . uint", scope);
	return estApplicable(ue) ? ue : uint;
}

export function uint(ctx: Context, scope: Scope): number {
	const u_saisi = ctx.get("enveloppe . plancher bas . u saisi", scope);
	if (u_saisi) return u_saisi;

	const u0 = ctx.get("enveloppe . plancher bas . u0", scope);
	const isolation = ctx.get("enveloppe . plancher bas . isolation", scope);
	if (isolation === false) return u0;

	const annee_construction = ctx.get(
		"enveloppe . plancher bas . annee construction",
		scope,
	);
	const annee_isolation = ctx.get(
		"enveloppe . plancher bas . isolation . annee installation",
		scope,
	);
	const epaisseur_isolation = ctx.get(
		"enveloppe . plancher bas . isolation . epaisseur",
		scope,
	);
	const resistance_isolation = ctx.get(
		"enveloppe . plancher bas . isolation . resistance",
		scope,
	);

	if (isolation && estApplicable(resistance_isolation) && resistance_isolation)
		return 1 / (1 / u0 + resistance_isolation);
	if (isolation && estApplicable(epaisseur_isolation) && epaisseur_isolation)
		return 1 / (1 / u0 + epaisseur_isolation / 1000 / 0.042);

	return Math.min(
		u0,
		valeurForfaitaire({
			ctx: ctx,
			table: "enveloppe . plancher bas . u",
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

function ue(ctx: Context, scope: Scope): number | NonApplicable {
	switch (scope.position.mitoyennete) {
		case enveloppe.common.Mitoyennete.enum.terre_plein:
		case enveloppe.common.Mitoyennete.enum.vide_sanitaire:
		case enveloppe.common.Mitoyennete.enum.sous_sol_non_chauffe:
			break;
		default:
			return NonApplicable;
	}

	const surface_ue = scope.position.surface_ue;
	const perimetre_ue = scope.position.perimetre_ue;

	return interpolation({
		x: Math.round((2 * surface_ue) / perimetre_ue),
		y: ctx.get("enveloppe . plancher bas . uint", scope),
		points: valeursForfaitaires({
			ctx: ctx,
			table: "enveloppe . plancher bas . ue",
			criteres: {
				mitoyennete: scope.position.mitoyennete,
				annee_construction: ctx.get(
					"enveloppe . plancher bas . annee construction",
					scope,
				),
			},
		}).map((value) => ({
			x: value["2s/p"],
			y: value["u"],
			q: value["ue"],
		})),
	});
}

function u0(ctx: Context, scope: Scope): number {
	const u0_saisi = ctx.get("enveloppe . plancher bas . u0 saisi", scope);
	if (u0_saisi) return u0_saisi;
	const TypePlancherBas = enveloppe.plancherBas.TypePlancherBas;
	switch (scope.type) {
		case TypePlancherBas.enum.plancher_avec_ou_sans_remplissage:
		case TypePlancherBas.enum.plancher_entre_solives_metalliques:
			return 1.45;
		case TypePlancherBas.enum.plancher_entre_solives_bois:
		case TypePlancherBas.enum.bardeaux_et_remplissage:
			return 1.1;
		case TypePlancherBas.enum.plancher_bois_sur_solives_metalliques:
		case TypePlancherBas.enum.plancher_bois_sur_solives_bois:
			return 1.6;
		case TypePlancherBas.enum.voutains_sur_solives_metalliques:
			return 1.75;
		case TypePlancherBas.enum.voutains_briques_ou_moellons:
			return 0.8;
		case TypePlancherBas.enum.plancher_entrevous_isolant:
			return 0.45;
		default:
			return 2;
	}
}

function surface(ctx: Context, scope: Scope): number {
	return scope.position.surface;
}

function surface_ue(ctx: Context, scope: Scope): number | NonApplicable {
	switch (scope.position.mitoyennete) {
		case enveloppe.common.Mitoyennete.enum.terre_plein:
		case enveloppe.common.Mitoyennete.enum.vide_sanitaire:
		case enveloppe.common.Mitoyennete.enum.sous_sol_non_chauffe:
			return scope.position.surface_ue;
		default:
			return NonApplicable;
	}
}

function perimetre_ue(ctx: Context, scope: Scope): number | NonApplicable {
	switch (scope.position.mitoyennete) {
		case enveloppe.common.Mitoyennete.enum.terre_plein:
		case enveloppe.common.Mitoyennete.enum.vide_sanitaire:
		case enveloppe.common.Mitoyennete.enum.sous_sol_non_chauffe:
			return scope.position.perimetre_ue;
		default:
			return NonApplicable;
	}
}

function mitoyennete(ctx: Context, scope: Scope): enveloppe.common.Mitoyennete {
	return scope.position.mitoyennete;
}

function type(
	ctx: Context,
	scope: Scope,
): enveloppe.plancherBas.TypePlancherBas | null {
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
	switch (scope.position.mitoyennete) {
		case enveloppe.common.Mitoyennete.enum.terre_plein:
			return (
				ctx.get("enveloppe . plancher bas . annee construction", scope) >= 2001
			);
		default:
			return false;
	}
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
	"enveloppe . plancher bas . dp": dp,
	"enveloppe . plancher bas . sdep": sdep,
	"enveloppe . plancher bas . b": b,
	"enveloppe . plancher bas . bver": bver,
	"enveloppe . plancher bas . u": u,
	"enveloppe . plancher bas . u0": u0,
	"enveloppe . plancher bas . ue": ue,
	"enveloppe . plancher bas . uint": uint,
	"enveloppe . plancher bas . u0 saisi": u0_saisi,
	"enveloppe . plancher bas . u saisi": u_saisi,
	"enveloppe . plancher bas . surface": surface,
	"enveloppe . plancher bas . surface ue": surface_ue,
	"enveloppe . plancher bas . perimetre ue": perimetre_ue,
	"enveloppe . plancher bas . mitoyennete": mitoyennete,
	"enveloppe . plancher bas . type": type,
	"enveloppe . plancher bas . isolation": isolation,
	"enveloppe . plancher bas . isolation . defaut": isolation_defaut,
	"enveloppe . plancher bas . isolation . annee installation": annee_isolation,
	"enveloppe . plancher bas . isolation . type": type_isolation,
	"enveloppe . plancher bas . isolation . epaisseur": epaisseur_isolation,
	"enveloppe . plancher bas . isolation . resistance": resistance_isolation,
	"enveloppe . plancher bas . annee renovation": annee_renovation,
	"enveloppe . plancher bas . annee construction": annee_construction,
	"enveloppe . plancher bas . local non chauffe": local_non_chauffe,
	"enveloppe . plancher bas . espace tampon solarise": espace_tampon_solarise,
};
