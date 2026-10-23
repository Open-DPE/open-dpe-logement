import type { Context } from "../../core.js";
import { NonApplicable, enveloppe } from "../common.js";
import { estApplicable, valeurForfaitaire } from "../../mecanisms/index.js";
import * as paroi from "./enveloppe.paroi.js";

type Scope = enveloppe.porte.Porte;

function dp(ctx: Context, scope: Scope): number {
	const u = ctx.get("enveloppe . porte . u", scope);
	const sdep = ctx.get("enveloppe . porte . sdep", scope);
	const b = ctx.get("enveloppe . porte . b", scope);
	return sdep * b * u;
}

function b(ctx: Context, scope: Scope): number {
	return paroi.b(ctx, {
		mitoyennete: scope.position.mitoyennete,
		bver: ctx.get("enveloppe . porte . bver", scope),
		localNonChauffe: ctx.get("enveloppe . porte . local non chauffe", scope),
	});
}

function bver(ctx: Context, scope: Scope): number | NonApplicable {
	const ets = ctx.get("enveloppe . porte . espace tampon solarise", scope);
	return estApplicable(ets)
		? paroi.bver(ctx, {
				ets,
				isolation: ctx.get("enveloppe . porte . isolation", scope),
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
	return (
		scope.u ||
		valeurForfaitaire({
			ctx: ctx,
			table: "enveloppe . porte . u",
			valeur: "u",
			criteres: {
				type_vitrage: ctx.get("enveloppe . porte . vitrage . type", scope),
				isolation: ctx.get("enveloppe . porte . isolation", scope),
				sas: ctx.get("enveloppe . porte . sas", scope),
				taux_vitrage: ctx.get("enveloppe . porte . vitrage . taux", scope),
				materiau: ctx.get("enveloppe . porte . materiau", scope),
			},
		})
	);
}

function surface(ctx: Context, scope: Scope): number {
	return scope.position.surface;
}

function mitoyennete(ctx: Context, scope: Scope): enveloppe.common.Mitoyennete {
	return scope.position.mitoyennete;
}

function aiu(ctx: Context, scope: Scope): number | NonApplicable {
	return estApplicable(ctx.get("enveloppe . porte . local non chauffe", scope))
		? scope.position.surface
		: NonApplicable;
}

function isolation(ctx: Context, scope: Scope): boolean {
	return scope.isolation ?? false;
}

function annee_installation(ctx: Context, scope: Scope): number {
	return scope.annee_installation ?? ctx.get("batiment . annee construction");
}

function u_saisi(ctx: Context, scope: Scope): number | null {
	return scope.u;
}

function type_vitrage(
	ctx: Context,
	scope: Scope,
): enveloppe.porte.TypeVitrage | NonApplicable {
	return scope.vitrage
		? (scope.vitrage.type ?? enveloppe.porte.TypeVitrage.enum.simple_vitrage)
		: NonApplicable;
}

function surface_vitrage(ctx: Context, scope: Scope): number {
	return scope.vitrage ? scope.vitrage.surface : 0;
}

function taux_vitrage(ctx: Context, scope: Scope): number {
	return scope.vitrage ? scope.vitrage.surface / scope.position.surface : 0;
}

function materiau(ctx: Context, scope: Scope): enveloppe.porte.MateriauPorte {
	return scope.materiau ?? enveloppe.porte.MateriauPorte.enum.pvc;
}

function sas(ctx: Context, scope: Scope): boolean {
	return scope.position.sas;
}

function type_pose(ctx: Context, scope: Scope): enveloppe.common.TypePose {
	return (
		scope.position.type_pose ?? enveloppe.common.TypePose.enum.nu_interieur
	);
}

function largeur_dormant(ctx: Context, scope: Scope): number {
	return scope.menuiserie.largeur_dormant ?? 50;
}

function retour_isolation(ctx: Context, scope: Scope): boolean {
	return scope.menuiserie.retour_isolation ?? false;
}

function joint(ctx: Context, scope: Scope): boolean {
	return scope.menuiserie.joint ?? false;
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
	"enveloppe . porte . dp": dp,
	"enveloppe . porte . sdep": sdep,
	"enveloppe . porte . b": b,
	"enveloppe . porte . bver": bver,
	"enveloppe . porte . u": u,
	"enveloppe . porte . surface": surface,
	"enveloppe . porte . mitoyennete": mitoyennete,
	"enveloppe . porte . aiu": aiu,
	"enveloppe . porte . isolation": isolation,
	"enveloppe . porte . annee installation": annee_installation,
	"enveloppe . porte . u saisi": u_saisi,
	"enveloppe . porte . taux vitrage": taux_vitrage,
	"enveloppe . porte . vitrage . type": type_vitrage,
	"enveloppe . porte . vitrage . surface": surface_vitrage,
	"enveloppe . porte . vitrage . taux": taux_vitrage,
	"enveloppe . porte . materiau": materiau,
	"enveloppe . porte . sas": sas,
	"enveloppe . porte . type pose": type_pose,
	"enveloppe . porte . largeur dormant": largeur_dormant,
	"enveloppe . porte . retour isolation": retour_isolation,
	"enveloppe . porte . joint": joint,
	"enveloppe . porte . local non chauffe": local_non_chauffe,
	"enveloppe . porte . espace tampon solarise": espace_tampon_solarise,
};
