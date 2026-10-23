import { type Context } from "../../core.js";
import { type ParMois, NonApplicable, enveloppe } from "../common.js";
import * as paroi from "./enveloppe.paroi.js";

import {
	estApplicable,
	interpolation,
	minimum,
	pourChaqueMois,
	somme,
	sommeDeChaqueMois,
	valeurForfaitaire,
	valeursForfaitaires,
	valeurForfaitaireParMois,
} from "../../mecanisms/index.js";

type Scope = enveloppe.baie.Baie;

function dp(ctx: Context, scope: Scope): number {
	if (ctx.get("enveloppe . baie . est double fenetre", scope)) return 0;
	const u = ctx.get("enveloppe . baie . u", scope);
	const sdep = ctx.get("enveloppe . baie . sdep", scope);
	const b = ctx.get("enveloppe . baie . b", scope);
	return sdep * b * u;
}

function b(ctx: Context, scope: Scope): number {
	return paroi.b(ctx, {
		mitoyennete: scope.position.mitoyennete,
		bver: ctx.get("enveloppe . baie . bver", scope),
		localNonChauffe: ctx.get("enveloppe . baie . local non chauffe", scope),
	});
}

function bver(ctx: Context, scope: Scope): number | NonApplicable {
	const ets = ctx.get("enveloppe . baie . espace tampon solarise", scope);
	return estApplicable(ets)
		? paroi.bver(ctx, {
				ets,
				isolation: ctx.get("enveloppe . baie . isolation", scope),
			})
		: NonApplicable;
}

function sdep(ctx: Context, scope: Scope): number {
	if (ctx.get("enveloppe . baie . est double fenetre", scope)) return 0;
	switch (ctx.get("enveloppe . baie . mitoyennete", scope)) {
		case enveloppe.common.Mitoyennete.enum.local_residentiel:
			return 0;
		default:
			return ctx.get("enveloppe . baie . surface", scope);
	}
}

function u(ctx: Context, scope: Scope): number {
	const uw = ctx.get("enveloppe . baie . uw", scope);
	const deltar = ctx.get("enveloppe . baie . deltar", scope);
	const u_saisi = ctx.get("enveloppe . baie . u saisi", scope);
	if (u_saisi) return u_saisi;
	if (deltar === 0) return uw;

	return interpolation({
		x: uw,
		points: valeursForfaitaires({
			ctx: ctx,
			table: "enveloppe . baie . ujn",
			criteres: { deltar },
		}).map((value) => ({
			x: value["uw"],
			y: value["ujn"],
		})),
	});
}

function deltar(ctx: Context, scope: Scope): number {
	const enums = enveloppe.baie.TypeFermeture.enum;
	switch (ctx.get("enveloppe . baie . type fermeture", scope)) {
		case enums.jalousie_accordeon:
		case enums.fermeture_lames_orientables:
		case enums.venitiens_exterieurs_metal:
		case enums.volet_battant_avec_ajours_fixes:
		case enums.persiennes_avec_ajours_fixes:
			return 0.08;
		case enums.fermeture_sans_ajours:
		case enums.volets_roulants_aluminium:
			return 0.15;
		case enums.volets_roulants_pvc_bois_epaisseur_lte_12mm:
		case enums.persienne_coulissante_epaisseur_lte_22mm:
		case enums.volet_battant_pvc_bois_epaisseur_lte_22mm:
			return 0.19;
		case enums.volets_roulants_pvc_bois_epaisseur_gt_12mm:
		case enums.persienne_coulissante_epaisseur_gt_22mm:
		case enums.volet_battant_pvc_bois_epaisseur_gt_22mm:
		case enums.fermeture_isolee_sans_ajours:
			return 0.25;
		case enums.sans_fermeture:
			return 0;
	}
}

function uw(ctx: Context, scope: Scope): number {
	const uw1 = ctx.get("enveloppe . baie . uw1", scope);
	const uw2 = ctx.get("enveloppe . baie . uw2", scope);
	return estApplicable(uw2) ? 1 / (1 / uw1 + 1 / uw2 + 0.7) : uw1;
}

function uw1(ctx: Context, scope: Scope): number {
	const uw_saisi = ctx.get("enveloppe . baie . uw saisi", scope);
	if (uw_saisi) return uw_saisi;

	const type = ctx.get("enveloppe . baie . type", scope);
	switch (type) {
		case enveloppe.baie.TypeBaie.enum.brique_verre_creuse:
			return 2;
		case enveloppe.baie.TypeBaie.enum.brique_verre_pleine:
			return 3.5;
		case enveloppe.baie.TypeBaie.enum.polycarbonate:
			return 3;
	}

	return interpolation({
		x: ctx.get("enveloppe . baie . ug1", scope),
		points: valeursForfaitaires({
			ctx: ctx,
			table: "enveloppe . baie . uw",
			criteres: {
				type_baie: type,
				soubassement: ctx.get("enveloppe . baie . soubassement", scope),
				materiau: ctx.get("enveloppe . baie . materiau", scope),
				rupteur_pont_thermique: ctx.get(
					"enveloppe . baie . rupteur pont thermique",
					scope,
				),
			},
		}).map((value) => ({
			x: value["ug"],
			y: value["uw"],
		})),
	});
}

function uw2(ctx: Context, scope: Scope): number | NonApplicable {
	return scope.position.baie_id
		? ctx.get(
				"enveloppe . baie . uw1",
				enveloppe.findBaie(scope.position.baie_id, ctx.situation.enveloppe),
			)
		: NonApplicable;
}

function ug1(ctx: Context, scope: Scope): number {
	const ug_saisi = ctx.get("enveloppe . baie . ug saisi", scope);
	if (ug_saisi) return ug_saisi;

	switch (ctx.get("enveloppe . baie . type", scope)) {
		case enveloppe.baie.TypeBaie.enum.brique_verre_creuse:
		case enveloppe.baie.TypeBaie.enum.brique_verre_pleine:
		case enveloppe.baie.TypeBaie.enum.polycarbonate:
			return 5.8;

		default: {
			const survitrage = ctx.get("enveloppe . baie . survitrage", scope);
			const nature_lame_air = ctx.get(
				"enveloppe . baie . vitrage . nature lame air",
				scope,
			);
			const epaisseur_lame_air = ctx.get(
				"enveloppe . baie . vitrage . epaisseur lame air",
				scope,
			);

			return valeurForfaitaire({
				ctx: ctx,
				table: "enveloppe . baie . ug",
				valeur: "ug",
				criteres: {
					type_vitrage: ctx.get("enveloppe . baie . vitrage . type", scope),
					type_survitrage: ctx.get(
						"enveloppe . baie . survitrage . type",
						scope,
					),
					inclinaison_vitrage: ctx.get("enveloppe . baie . inclinaison", scope),
					nature_lame_air: estApplicable(nature_lame_air)
						? nature_lame_air
						: estApplicable(survitrage)
							? enveloppe.baie.NatureLameAir.enum.air
							: null,
					epaisseur_lame_air: estApplicable(epaisseur_lame_air)
						? epaisseur_lame_air
						: estApplicable(survitrage)
							? ctx.get("enveloppe . baie . survitrage . epaisseur", scope)
							: null,
				},
			});
		}
	}
}

function ug2(ctx: Context, scope: Scope): number | NonApplicable {
	return scope.position.baie_id
		? ctx.get(
				"enveloppe . baie . ug1",
				enveloppe.findBaie(scope.position.baie_id, ctx.situation.enveloppe),
			)
		: NonApplicable;
}

function sse(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(ctx.get("enveloppe . baie . sse . j", scope));
}

function sse_j(ctx: Context, scope: Scope): ParMois<number> {
	if (ctx.get("enveloppe . baie . est double fenetre", scope))
		return pourChaqueMois(() => 0);

	const surface = scope.position.surface;
	const t = ctx.get("enveloppe . baie . t", scope);
	const c1 = ctx.get("enveloppe . baie . c1", scope);
	const fe = ctx.get("enveloppe . baie . fe", scope);
	const sw = ctx.get("enveloppe . baie . sw", scope);
	switch (ctx.get("enveloppe . baie . mitoyennete", scope)) {
		case enveloppe.common.Mitoyennete.enum.exterieur:
		case enveloppe.common.Mitoyennete.enum.local_non_chauffe: {
			return pourChaqueMois((mois) => surface * sw * fe * c1[mois] * t);
		}
		default:
			return pourChaqueMois(() => 0);
	}
}

function t(ctx: Context, scope: Scope): number {
	const ets = ctx.get("enveloppe . baie . espace tampon solarise", scope);
	if (estApplicable(ets))
		return ctx.get("enveloppe . espace tampon solarise . t", ets);

	switch (ctx.get("enveloppe . baie . mitoyennete", scope)) {
		case enveloppe.common.Mitoyennete.enum.exterieur:
			return 1;
		default:
			return 0;
	}
}

function c1(ctx: Context, scope: Scope): ParMois<number> {
	return valeurForfaitaireParMois({
		ctx: ctx,
		table: "climat . c1",
		valeur: "c1",
		criteres: {
			zone_climatique: ctx.get("climat . zone climatique"),
			orientation: ctx.get("enveloppe . baie . orientation", scope),
			inclinaison: ctx.get("enveloppe . baie . inclinaison", scope),
		},
	});
}

function fe(ctx: Context, scope: Scope): number {
	const fe1 = ctx.get("enveloppe . baie . fe1", scope);
	const fe2 = ctx.get("enveloppe . baie . fe2", scope);
	return fe1 * fe2;
}

function fe1(ctx: Context, scope: Scope): number {
	return minimum(
		1,
		...ctx
			.get("enveloppe . baie . masques", scope)
			.map((i) => ctx.get("enveloppe . masque . fe1", i)),
	);
}

function fe2(ctx: Context, scope: Scope): number {
	const omb = ctx.get("enveloppe . baie . omb", scope);
	return minimum(
		(100 - omb) / 100,
		...ctx
			.get("enveloppe . baie . masques", scope)
			.map((i) => ctx.get("enveloppe . masque . fe2", i)),
	);
}

function omb(ctx: Context, scope: Scope): number {
	return minimum(
		100,
		somme(
			...ctx
				.get("enveloppe . baie . masques", scope)
				.map((i) => ctx.get("enveloppe . masque . omb", i)),
		),
	);
}

function sw(ctx: Context, scope: Scope): number {
	const sw1 = ctx.get("enveloppe . baie . sw1", scope);
	const sw2 = ctx.get("enveloppe . baie . sw2", scope);
	return estApplicable(sw2) ? sw1 * sw2 : sw1;
}

function sw1(ctx: Context, scope: Scope): number {
	return (
		scope.sw ||
		valeurForfaitaire({
			ctx: ctx,
			table: "enveloppe . baie . sw",
			valeur: "sw",
			criteres: {
				type_baie: scope.type,
				soubassement: ctx.get("enveloppe . baie . soubassement", scope),
				type_pose: ctx.get("enveloppe . baie . type pose", scope),
				materiau: ctx.get("enveloppe . baie . materiau", scope),
				type_vitrage: ctx.get("enveloppe . baie . vitrage . type", scope),
				type_survitrage: ctx.get("enveloppe . baie . survitrage . type", scope),
				rupteur_pont_thermique: ctx.get(
					"enveloppe . baie . rupteur pont thermique",
					scope,
				),
			},
		})
	);
}

function sw2(ctx: Context, scope: Scope): number | NonApplicable {
	return scope.position.baie_id
		? ctx.get(
				"enveloppe . baie . sw1",
				enveloppe.findBaie(scope.position.baie_id, ctx.situation.enveloppe),
			)
		: NonApplicable;
}

function isolation(ctx: Context, scope: Scope): boolean {
	switch (ctx.get("enveloppe . baie . vitrage . type", scope)) {
		case enveloppe.baie.TypeVitrage.enum.triple_vitrage:
		case enveloppe.baie.TypeVitrage.enum.triple_vitrage_fe:
			return true;
		default:
			return false;
	}
}

function surface(ctx: Context, scope: Scope): number {
	return scope.position.surface;
}

function mitoyennete(ctx: Context, scope: Scope): enveloppe.common.Mitoyennete {
	return scope.position.mitoyennete;
}

function orientation(
	ctx: Context,
	scope: Scope,
): enveloppe.common.OrientationParoi {
	return scope.position.orientation;
}

function inclinaison(ctx: Context, scope: Scope): number {
	return scope.position.inclinaison;
}

function type(ctx: Context, scope: Scope): enveloppe.baie.TypeBaie {
	return scope.type;
}

function materiau(
	ctx: Context,
	scope: Scope,
): enveloppe.baie.MateriauBaie | NonApplicable {
	switch (scope.type) {
		case enveloppe.baie.TypeBaie.enum.fenetre_battante:
		case enveloppe.baie.TypeBaie.enum.fenetre_coulissante:
		case enveloppe.baie.TypeBaie.enum.porte_fenetre_battante:
		case enveloppe.baie.TypeBaie.enum.porte_fenetre_coulissante:
			return scope.menuiserie.materiau ?? enveloppe.baie.MateriauBaie.enum.pvc;
		default:
			return NonApplicable;
	}
}

function type_pose(
	ctx: Context,
	scope: Scope,
): enveloppe.common.TypePose | NonApplicable {
	switch (scope.type) {
		case enveloppe.baie.TypeBaie.enum.fenetre_battante:
		case enveloppe.baie.TypeBaie.enum.fenetre_coulissante:
		case enveloppe.baie.TypeBaie.enum.porte_fenetre_battante:
		case enveloppe.baie.TypeBaie.enum.porte_fenetre_coulissante:
			return (
				scope.position.type_pose ?? enveloppe.common.TypePose.enum.nu_interieur
			);
		default:
			return NonApplicable;
	}
}

function type_fermeture(
	ctx: Context,
	scope: Scope,
): enveloppe.baie.TypeFermeture {
	return scope.type_fermeture;
}

function protection_solaire(ctx: Context, scope: Scope): boolean {
	return scope.protection_solaire ?? false;
}

function u_saisi(ctx: Context, scope: Scope): number | null {
	return scope.u;
}

function uw_saisi(ctx: Context, scope: Scope): number | null {
	return scope.uw;
}

function ug_saisi(ctx: Context, scope: Scope): number | null {
	return scope.ug;
}

function sw_saisi(ctx: Context, scope: Scope): number | null {
	return scope.sw;
}

function type_vitrage(ctx: Context, scope: Scope): enveloppe.baie.TypeVitrage {
	return scope.vitrage.type ?? enveloppe.baie.TypeVitrage.enum.simple_vitrage;
}

function nature_lame_air_vitrage(
	ctx: Context,
	scope: Scope,
): enveloppe.baie.NatureLameAir | NonApplicable {
	switch (scope.vitrage.type) {
		case enveloppe.baie.TypeVitrage.enum.double_vitrage:
		case enveloppe.baie.TypeVitrage.enum.double_vitrage_fe:
		case enveloppe.baie.TypeVitrage.enum.triple_vitrage:
		case enveloppe.baie.TypeVitrage.enum.triple_vitrage_fe:
			return scope.vitrage.nature_lame ?? enveloppe.baie.NatureLameAir.enum.air;
		default:
			return NonApplicable;
	}
}

function epaisseur_lame_air_vitrage(
	ctx: Context,
	scope: Scope,
): number | NonApplicable {
	switch (scope.vitrage.type) {
		case enveloppe.baie.TypeVitrage.enum.double_vitrage:
		case enveloppe.baie.TypeVitrage.enum.double_vitrage_fe:
		case enveloppe.baie.TypeVitrage.enum.triple_vitrage:
		case enveloppe.baie.TypeVitrage.enum.triple_vitrage_fe:
			return scope.vitrage.epaisseur_lame ?? 6;
		default:
			return NonApplicable;
	}
}

function survitrage(ctx: Context, scope: Scope): boolean {
	return scope.survitrage !== null;
}

function type_survitrage(
	ctx: Context,
	scope: Scope,
): enveloppe.baie.TypeSurvitrage | NonApplicable {
	return scope.survitrage
		? (scope.survitrage.type ??
				enveloppe.baie.TypeSurvitrage.enum.survitrage_simple)
		: NonApplicable;
}

function epaisseur_survitrage(
	ctx: Context,
	scope: Scope,
): number | NonApplicable {
	return scope.survitrage
		? (scope.survitrage.epaisseur_lame ?? 6)
		: NonApplicable;
}

function rupteur_pont_thermique(ctx: Context, scope: Scope): boolean {
	return scope.menuiserie?.rupteur_pont_thermique ?? false;
}

function soubassement(ctx: Context, scope: Scope): boolean | NonApplicable {
	switch (scope.type) {
		case enveloppe.baie.TypeBaie.enum.porte_fenetre_battante:
		case enveloppe.baie.TypeBaie.enum.porte_fenetre_coulissante:
			return scope.menuiserie.soubassement ?? false;
		default:
			return NonApplicable;
	}
}

function joint(ctx: Context, scope: Scope): boolean | NonApplicable {
	switch (scope.type) {
		case enveloppe.baie.TypeBaie.enum.fenetre_battante:
		case enveloppe.baie.TypeBaie.enum.fenetre_coulissante:
		case enveloppe.baie.TypeBaie.enum.porte_fenetre_battante:
		case enveloppe.baie.TypeBaie.enum.porte_fenetre_coulissante:
			return scope.menuiserie.joint ?? false;
		default:
			return NonApplicable;
	}
}

function largeur_dormant(ctx: Context, scope: Scope): number | NonApplicable {
	switch (scope.type) {
		case enveloppe.baie.TypeBaie.enum.fenetre_battante:
		case enveloppe.baie.TypeBaie.enum.fenetre_coulissante:
		case enveloppe.baie.TypeBaie.enum.porte_fenetre_battante:
		case enveloppe.baie.TypeBaie.enum.porte_fenetre_coulissante:
			return scope.menuiserie.largeur_dormant ?? 50;
		default:
			return NonApplicable;
	}
}

function retour_isolation(ctx: Context, scope: Scope): boolean | NonApplicable {
	switch (scope.type) {
		case enveloppe.baie.TypeBaie.enum.fenetre_battante:
		case enveloppe.baie.TypeBaie.enum.fenetre_coulissante:
		case enveloppe.baie.TypeBaie.enum.porte_fenetre_battante:
		case enveloppe.baie.TypeBaie.enum.porte_fenetre_coulissante:
			return scope.menuiserie.retour_isolation ?? false;
		default:
			return NonApplicable;
	}
}

function double_fenetre(
	ctx: Context,
	scope: Scope,
): enveloppe.baie.Baie | null {
	return scope.position.baie_id
		? enveloppe.findBaie(scope.position.baie_id, ctx.situation.enveloppe)
		: null;
}

function est_double_fenetre(ctx: Context, scope: Scope): boolean {
	const uw1 = ctx.get("enveloppe . baie . uw1", scope);
	const uw2 = ctx.get("enveloppe . baie . uw2", scope);
	return estApplicable(uw2) ? uw2 < uw1 : false;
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

function masques(
	ctx: Context,
	scope: Scope,
): Array<{
	baie: enveloppe.baie.Baie;
	masque: enveloppe.masque.Masque;
}> {
	return scope.position.masques.map((i) => ({
		baie: scope,
		masque: i,
	}));
}

export default {
	"enveloppe . baie . dp": dp,
	"enveloppe . baie . b": b,
	"enveloppe . baie . bver": bver,
	"enveloppe . baie . sdep": sdep,
	"enveloppe . baie . u": u,
	"enveloppe . baie . deltar": deltar,
	"enveloppe . baie . uw": uw,
	"enveloppe . baie . uw1": uw1,
	"enveloppe . baie . uw2": uw2,
	"enveloppe . baie . ug1": ug1,
	"enveloppe . baie . ug2": ug2,
	"enveloppe . baie . sse": sse,
	"enveloppe . baie . sse . j": sse_j,
	"enveloppe . baie . c1": c1,
	"enveloppe . baie . t": t,
	"enveloppe . baie . fe": fe,
	"enveloppe . baie . fe1": fe1,
	"enveloppe . baie . fe2": fe2,
	"enveloppe . baie . omb": omb,
	"enveloppe . baie . sw": sw,
	"enveloppe . baie . sw1": sw1,
	"enveloppe . baie . sw2": sw2,
	"enveloppe . baie . isolation": isolation,
	"enveloppe . baie . surface": surface,
	"enveloppe . baie . orientation": orientation,
	"enveloppe . baie . inclinaison": inclinaison,
	"enveloppe . baie . mitoyennete": mitoyennete,
	"enveloppe . baie . type": type,
	"enveloppe . baie . materiau": materiau,
	"enveloppe . baie . type pose": type_pose,
	"enveloppe . baie . type fermeture": type_fermeture,
	"enveloppe . baie . protection solaire": protection_solaire,
	"enveloppe . baie . u saisi": u_saisi,
	"enveloppe . baie . ug saisi": ug_saisi,
	"enveloppe . baie . uw saisi": uw_saisi,
	"enveloppe . baie . sw saisi": sw_saisi,
	"enveloppe . baie . vitrage . type": type_vitrage,
	"enveloppe . baie . vitrage . nature lame air": nature_lame_air_vitrage,
	"enveloppe . baie . vitrage . epaisseur lame air": epaisseur_lame_air_vitrage,
	"enveloppe . baie . survitrage": survitrage,
	"enveloppe . baie . survitrage . type": type_survitrage,
	"enveloppe . baie . survitrage . epaisseur": epaisseur_survitrage,
	"enveloppe . baie . rupteur pont thermique": rupteur_pont_thermique,
	"enveloppe . baie . soubassement": soubassement,
	"enveloppe . baie . joint": joint,
	"enveloppe . baie . largeur dormant": largeur_dormant,
	"enveloppe . baie . retour isolation": retour_isolation,
	"enveloppe . baie . est double fenetre": est_double_fenetre,
	"enveloppe . baie . double fenetre": double_fenetre,
	"enveloppe . baie . local non chauffe": local_non_chauffe,
	"enveloppe . baie . espace tampon solarise": espace_tampon_solarise,
	"enveloppe . baie . masques": masques,
};
