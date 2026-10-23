import { type Context } from "../../core.js";
import * as guards from "./chauffage.generateur.common.js";

import { ValeurNonApplicableError } from "../../errors.js";

import {
	_consommation,
	_kpcs,
	NonApplicable,
	chauffage,
	type ParMois,
	ecs,
} from "../common.js";

import {
	estApplicable,
	evalue,
	maximum,
	minimum,
	pourChaqueMois,
	somme,
	sommeDeChaqueMois,
	toutesCesConditions,
	uneDeCesConditions,
	valeurForfaitaire,
} from "../../mecanisms/index.js";

type Scope = chauffage.generateur.Generateur;

function pn(ctx: Context, scope: Scope): number {
	const pn_saisi = ctx.get("chauffage . generateur . pn saisi", scope);
	if (pn_saisi) return pn_saisi;

	const pdim = ctx.get("chauffage . generateur . pdim", scope);

	switch (true) {
		case guards.estChaudiereCombustion(scope):
		case guards.estChaudiereElectrique(scope):
		case guards.estPacHybride(scope): {
			return pdim <= 40
				? valeurForfaitaire({
						ctx: ctx,
						table: "chauffage . pn",
						valeur: "pn",
						criteres: {
							chaudiere_murale: ctx.get(
								"chauffage . generateur . chaudiere murale",
								scope,
							),
							annee_installation: ctx.get(
								"chauffage . generateur . annee installation",
								scope,
							),
							pdim,
						},
					})
				: (Math.trunc(pdim / 5) + 1) * 5;
		}
		default:
			return pdim;
	}
}

function pn_saisi(ctx: Context, scope: Scope): number | null {
	return scope.signaletique.pn;
}

function pdim(ctx: Context, scope: Scope): number {
	const generateur_mixte = ctx.get(
		"chauffage . generateur . generateur mixte",
		scope,
	);

	return generateur_mixte
		? maximum(
				ctx.get("ecs . generateur . pecs", generateur_mixte),
				ctx.get("chauffage . generateur . pch", scope),
			)
		: ctx.get("chauffage . generateur . pch", scope);
}

function pch(ctx: Context, scope: Scope): number {
	return somme(
		...ctx
			.get("chauffage . generateur . systemes", scope)
			.map((s) => ctx.get("chauffage . systeme . pch", s)),
	);
}

function paux(ctx: Context, scope: Scope): number {
	if (ctx.get("chauffage . generateur . multi batiment", scope)) return 0;

	const pn = ctx.get("chauffage . generateur . pn", scope);
	const { G, H, pn_max, paux } = valeurForfaitaire({
		ctx: ctx,
		table: "chauffage . paux",
		criteres: {
			type: ctx.get("chauffage . generateur . type", scope),
			energie: ctx.get("chauffage . generateur . energie", scope),
			ventouse: ctx.get("chauffage . generateur . ventouse", scope),
		},
	});
	const Pn = pn_max ? Math.min(pn_max, pn) : pn;
	return evalue(String(paux), { G, H, Pn });
}

type Combustion = {
	rpint: number;
	rpn: number;
	qp0: number;
	pveilleuse: number;
};

function combustion(
	ctx: Context,
	scope: guards.GenerateurCombustion,
): Combustion {
	const pn = ctx.get("chauffage . generateur . pn", scope);
	const { rpn, rpint, qp0, pveilleuse, pn_max } = valeurForfaitaire({
		ctx: ctx,
		table: "chauffage . combustion",
		criteres: {
			pn,
			type: ctx.get("chauffage . generateur . type", scope),
			energie:
				ctx.get("chauffage . generateur . bienergie", scope) ??
				ctx.get("chauffage . generateur . energie", scope),
			mode_combustion: ctx.get(
				"chauffage . generateur . mode combustion",
				scope,
			),
			annee_installation: ctx.get(
				"chauffage . generateur . annee installation",
				scope,
			),
		},
	});

	const ventouse = ctx.get("chauffage . generateur . ventouse", scope);
	const E = ventouse ? 1.75 : 2.5;
	const F = ventouse ? -0.55 : -0.8;
	const Pn = pn_max ? Math.min(pn_max, pn) : pn;
	const logPn = Math.log10(Pn);
	const data = { E, F, Pn, logPn };

	return {
		rpn: evalue(String(rpn), data),
		rpint: evalue(String(rpint), data),
		qp0: evalue(String(qp0), data),
		pveilleuse: pveilleuse,
	};
}

function rpn(ctx: Context, scope: guards.GenerateurCombustion): number {
	const { rpn } = ctx.get("chauffage . generateur . combustion", scope);
	return ctx.get("chauffage . generateur . rpn saisi", scope) || rpn;
}

function rpn_saisi(ctx: Context, scope: Scope): number | null {
	return scope.signaletique.rpn;
}

function rpint(ctx: Context, scope: guards.GenerateurCombustion): number {
	const { rpint } = ctx.get("chauffage . generateur . combustion", scope);
	return ctx.get("chauffage . generateur . rpint saisi", scope) || rpint;
}

function rpint_saisi(ctx: Context, scope: Scope): number | null {
	return scope.signaletique.rpint;
}

function pveilleuse(ctx: Context, scope: guards.GenerateurCombustion): number {
	const { pveilleuse } = ctx.get("chauffage . generateur . combustion", scope);
	return (
		ctx.get("chauffage . generateur . pveilleuse saisi", scope) || pveilleuse
	);
}

function pveilleuse_saisi(ctx: Context, scope: Scope): number | null {
	return scope.signaletique.pveilleuse;
}

function qp0(ctx: Context, scope: guards.GenerateurCombustion): number {
	const { qp0 } = ctx.get("chauffage . generateur . combustion", scope);
	const qp0_saisi = ctx.get("chauffage . generateur . qp0 saisi", scope);
	return qp0_saisi ? qp0_saisi / 1000 : qp0;
}

function qp0_saisi(ctx: Context, scope: Scope): number | null {
	return scope.signaletique.qp0;
}

function qp30(
	ctx: Context,
	scope: guards.ChaudiereCombustion | guards.PacHybride,
): number | NonApplicable {
	const energie = ctx.get("chauffage . generateur . energie", scope);
	const bienergie = ctx.get("chauffage . generateur . bienergie", scope);

	const applicable = toutesCesConditions(
		uneDeCesConditions(
			bienergie === chauffage.generateur.EnergieChauffage.enum.gaz_naturel,
			bienergie === chauffage.generateur.EnergieChauffage.enum.gpl,
			bienergie === chauffage.generateur.EnergieChauffage.enum.fioul,
			energie === chauffage.generateur.EnergieChauffage.enum.gaz_naturel,
			energie === chauffage.generateur.EnergieChauffage.enum.gpl,
			energie === chauffage.generateur.EnergieChauffage.enum.fioul,
		),
	);

	if (!applicable) return NonApplicable;

	const kpcs = _kpcs(bienergie ?? energie);
	const pn = ctx.get("chauffage . generateur . pn", scope);
	const rpint = (ctx.get("chauffage . generateur . rpint", scope) * 100) / kpcs;
	const tfonc = ctx.get("chauffage . generateur . regulation", scope)
		? ctx.get("chauffage . generateur . tfonc30", scope)
		: ctx.get("chauffage . generateur . tfonc100", scope);

	switch (ctx.get("chauffage . generateur . mode combustion", scope)) {
		case chauffage.generateur.ModeCombustion.enum.standard:
			return (
				0.3 *
				pn *
				((100 - (rpint + 0.1 * (50 - tfonc))) / (rpint + 0.1 * (50 - tfonc)))
			);
		case chauffage.generateur.ModeCombustion.enum.basse_temperature:
			return (
				0.3 *
				pn *
				((100 - (rpint + 0.1 * (40 - tfonc))) / (rpint + 0.1 * (40 - tfonc)))
			);
		case chauffage.generateur.ModeCombustion.enum.condensation:
			return (
				0.3 *
				pn *
				((100 - (rpint + 0.2 * (33 - tfonc))) / (rpint + 0.2 * (33 - tfonc)))
			);
	}
}

function qp50(ctx: Context, scope: guards.PoeleBou): number | NonApplicable {
	const categorie = ctx.get("chauffage . generateur . categorie", scope);
	const energie = ctx.get("chauffage . generateur . energie", scope);
	const bienergie = ctx.get("chauffage . generateur . bienergie", scope);

	const applicable = uneDeCesConditions(
		categorie === CategorieGenerateurChauffage.poele_bouilleur,
		categorie === CategorieGenerateurChauffage.generateur_air_chaud_combustion,
		toutesCesConditions(
			uneDeCesConditions(
				categorie === CategorieGenerateurChauffage.chaudiere_combustion,
				categorie === CategorieGenerateurChauffage.chaudiere_bois,
				categorie === CategorieGenerateurChauffage.pac_hybride,
			),
			uneDeCesConditions(
				bienergie === chauffage.generateur.EnergieChauffage.enum.bois_buche,
				bienergie === chauffage.generateur.EnergieChauffage.enum.bois_granule,
				bienergie === chauffage.generateur.EnergieChauffage.enum.bois_plaquette,
				energie === chauffage.generateur.EnergieChauffage.enum.bois_buche,
				energie === chauffage.generateur.EnergieChauffage.enum.bois_granule,
				energie === chauffage.generateur.EnergieChauffage.enum.bois_plaquette,
			),
		),
	);

	if (!applicable) return NonApplicable;

	const pn = ctx.get("chauffage . generateur . pn", scope);
	let rpint = ctx.get("chauffage . generateur . rpint", scope);

	if (!estApplicable(rpint)) throw new ValeurNonApplicableError(ctx, scope);

	const kpcs = _kpcs(bienergie ?? energie);
	rpint = (rpint * 100) / kpcs;

	return 0.5 * pn * ((100 - rpint) / rpint);
}

function qp100(ctx: Context, scope: Scope): number | NonApplicable {
	const energie = ctx.get("chauffage . generateur . energie", scope);
	const bienergie = ctx.get("chauffage . generateur . bienergie", scope);
	const pn = ctx.get("chauffage . generateur . pn", scope);
	const qp30 = ctx.get("chauffage . generateur . qp30", scope);
	const qp50 = ctx.get("chauffage . generateur . qp50", scope);

	if (!estApplicable(qp30) && !estApplicable(qp50)) return NonApplicable;

	let rpn = ctx.get("chauffage . generateur . rpn", scope);
	if (!estApplicable(rpn)) throw new ValeurNonApplicableError(ctx, scope);
	const kpcs = _kpcs(bienergie ?? energie);
	rpn = (rpn * 100) / kpcs;

	switch (true) {
		case estApplicable(qp30): {
			const tfonc100 = ctx.get("chauffage . generateur . tfonc100", scope);

			if (!estApplicable(tfonc100))
				throw new ValeurNonApplicableError(ctx, scope);

			return (
				pn *
				((100 - (rpn + 0.1 * (70 - tfonc100))) / (rpn + 0.1 * (70 - tfonc100)))
			);
		}

		case estApplicable(qp50):
			return pn * ((100 - rpn) / rpn);

		default:
			return NonApplicable;
	}
}

function scop(ctx: Context, scope: guards.Pac): number {
	return minimum(
		...ctx
			.get("chauffage . generateur . emissions", scope)
			.map((e) =>
				ctx.get("chauffage . emission . scop", { ...e, generateur: scope }),
			),
	);
}

function scop_saisi(ctx: Context, scope: Scope): number | null {
	return scope.signaletique.scop;
}

function tfonc30(
	ctx: Context,
	scope:
		| guards.ChaudiereCombustion
		| guards.PoeleBouilleur
		| guards.PacClassique
		| guards.PacHybride,
): number {
	return maximum(
		...ctx
			.get("chauffage . generateur . emissions", scope)
			.map((e) =>
				ctx.get("chauffage . emission . tfonc30", { ...e, generateur: scope }),
			),
	);
}

function tfonc30_saisi(ctx: Context, scope: Scope): number | null {
	return scope.signaletique.tfonc30;
}

function tfonc100(
	ctx: Context,
	scope:
		| guards.ChaudiereCombustion
		| guards.PoeleBouilleur
		| guards.PacClassique
		| guards.PacHybride,
): number {
	return maximum(
		...ctx
			.get("chauffage . generateur . emissions", scope)
			.map((e) =>
				ctx.get("chauffage . emission . tfonc100", { ...e, generateur: scope }),
			),
	);
}

function tfonc100_saisi(ctx: Context, scope: Scope): number | null {
	return scope.signaletique.tfonc100;
}

function qgen_rec(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(
		ctx.get("chauffage . generateur . qgen rec . j", scope),
	);
}

function qgen_rec_j(ctx: Context, scope: Scope): ParMois<number> {
	switch (ctx.get("chauffage . generateur . type", scope)) {
		case chauffage.generateur.Type.enum.generateur_air_chaud:
			return pourChaqueMois((m) => 0);
		default: {
			const qgen = ctx.get("chauffage . generateur . qgen", scope);
			const dper = ctx.get("chauffage . generateur . dper", scope);
			return ctx.get("chauffage . generateur . volume chauffe", scope)
				? pourChaqueMois((m) => qgen * dper[m])
				: pourChaqueMois(() => 0);
		}
	}
}

function qgen(ctx: Context, scope: Scope): number {
	if (!guards.estGenerateurCombustion(scope)) return 0;
	const cper = ctx.get("chauffage . generateur . cper", scope);
	const qp0 = ctx.get("chauffage . generateur . qp0", scope) * 1000;
	return 0.48 * cper * qp0;
}

function dper(ctx: Context, scope: Scope): ParMois<number> {
	const nref = ctx.get("chauffage . nref");
	const bch_hp = ctx.get("chauffage . bch hp . j");
	const pn = ctx.get("chauffage . generateur . pn", scope);
	const generateur_mixte = ctx.get(
		"chauffage . generateur . generateur mixte",
		scope,
	);
	return pourChaqueMois((m) =>
		generateur_mixte
			? minimum(
					nref[m],
					(1.3 * bch_hp[m]) / (0.3 * pn) + nref[m] * (1790 / 8760),
				)
			: minimum(nref[m], (1.3 * bch_hp[m]) / (0.3 * pn)),
	);
}

function cper(ctx: Context, scope: Scope): number {
	return ctx.get("chauffage . generateur . ventouse", scope) ? 0.75 : 5;
}

function type(ctx: Context, scope: Scope): chauffage.generateur.Type {
	return scope.type ?? chauffage.generateur.Type.enum.chaudiere;
}

function energie(
	ctx: Context,
	scope: Scope,
): chauffage.generateur.EnergieChauffage {
	return scope.energie ?? chauffage.generateur.EnergieChauffage.enum.fioul;
}

function bienergie(
	ctx: Context,
	scope: Scope,
): chauffage.generateur.Bienergie | null {
	return scope.bienergie;
}

function collectif(ctx: Context, scope: Scope): boolean {
	return scope.position.generateur_collectif;
}

function annee_installation(ctx: Context, scope: Scope): number {
	return scope.annee_installation ?? ctx.situation.batiment.annee_construction;
}

function multi_batiment(ctx: Context, scope: Scope): boolean {
	return scope.position.generateur_multi_batiment;
}

function volume_chauffe(ctx: Context, scope: Scope): boolean {
	return scope.position.position_volume_chauffe;
}

function reseau_chaleur(
	ctx: Context,
	scope: Scope,
): string | null | NonApplicable {
	switch (scope.type) {
		case chauffage.generateur.Type.enum.reseau_chaleur:
			return scope.position.reseau_chaleur_id;
		default:
			return NonApplicable;
	}
}

function chaudiere_murale(ctx: Context, scope: Scope): boolean | null {
	return scope.signaletique.chaudiere_murale;
}

function label(ctx: Context, scope: Scope): chauffage.generateur.Label | null {
	return scope.signaletique.label;
}

function mode_combustion(
	ctx: Context,
	scope: Scope,
): chauffage.generateur.ModeCombustion {
	return (
		scope.signaletique.mode_combustion ??
		chauffage.generateur.ModeCombustion.enum.standard
	);
}

function ventouse(ctx: Context, scope: Scope): boolean {
	return scope.signaletique.ventouse ?? false;
}

function regulation(ctx: Context, scope: Scope): boolean {
	return scope.signaletique.regulation ?? false;
}

function systemes(
	ctx: Context,
	scope: Scope,
): Array<{
	installation: chauffage.installation.Installation;
	generateur: chauffage.generateur.Generateur;
	systeme: chauffage.systeme.Systeme;
}> {
	return ctx
		.get("chauffage . systemes")
		.filter((i) => i.systeme.generateur_id === scope.id);
}

function emissions(
	ctx: Context,
	scope: Scope,
): Array<{
	systeme: chauffage.systeme.Systeme;
	generateur: chauffage.generateur.Generateur;
	installation: chauffage.installation.Installation;
	emetteur: chauffage.emetteur.Emetteur | null;
}> {
	return ctx
		.get("chauffage . generateur . systemes", scope)
		.flatMap((s) => ctx.get("chauffage . systeme . emissions", s));
}

function generateur_mixte(
	ctx: Context,
	scope: Scope,
): ecs.generateur.Generateur | null {
	return scope.position.generateur_mixte_id
		? ecs.findGenerateur(scope.position.generateur_mixte_id, ctx.situation.ecs)
		: null;
}

export default {
	"chauffage . generateur . pn": pn,
	"chauffage . generateur . pn saisi": pn_saisi,
	"chauffage . generateur . pdim": pdim,
	"chauffage . generateur . pch": pch,
	"chauffage . generateur . paux": paux,
	"chauffage . generateur . combustion": combustion,
	"chauffage . generateur . rpint": rpint,
	"chauffage . generateur . rpint saisi": rpint_saisi,
	"chauffage . generateur . rpn": rpn,
	"chauffage . generateur . rpn saisi": rpn_saisi,
	"chauffage . generateur . pveilleuse": pveilleuse,
	"chauffage . generateur . pveilleuse saisi": pveilleuse_saisi,
	"chauffage . generateur . qp0": qp0,
	"chauffage . generateur . qp0 saisi": qp0_saisi,
	"chauffage . generateur . qp30": qp30,
	"chauffage . generateur . qp50": qp50,
	"chauffage . generateur . qp100": qp100,
	"chauffage . generateur . scop": scop,
	"chauffage . generateur . scop saisi": scop_saisi,
	"chauffage . generateur . tfonc30": tfonc30,
	"chauffage . generateur . tfonc30 saisi": tfonc30_saisi,
	"chauffage . generateur . tfonc100": tfonc100,
	"chauffage . generateur . tfonc100 saisi": tfonc100_saisi,
	"chauffage . generateur . qgen rec": qgen_rec,
	"chauffage . generateur . qgen rec . j": qgen_rec_j,
	"chauffage . generateur . qgen": qgen,
	"chauffage . generateur . dper": dper,
	"chauffage . generateur . cper": cper,
	"chauffage . generateur . type": type,
	"chauffage . generateur . energie": energie,
	"chauffage . generateur . bienergie": bienergie,
	"chauffage . generateur . annee installation": annee_installation,
	"chauffage . generateur . collectif": collectif,
	"chauffage . generateur . multi batiment": multi_batiment,
	"chauffage . generateur . volume chauffe": volume_chauffe,
	"chauffage . generateur . reseau chaleur": reseau_chaleur,
	"chauffage . generateur . chaudiere murale": chaudiere_murale,
	"chauffage . generateur . label": label,
	"chauffage . generateur . mode combustion": mode_combustion,
	"chauffage . generateur . ventouse": ventouse,
	"chauffage . generateur . regulation": regulation,
	"chauffage . generateur . systemes": systemes,
	"chauffage . generateur . emissions": emissions,
	"chauffage . generateur . generateur mixte": generateur_mixte,
};
