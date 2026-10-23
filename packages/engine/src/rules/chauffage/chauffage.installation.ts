import { type Context } from "../../core.js";

import { estGenerateurCombustion } from "./chauffage.generateur.common.js";

import {
	estSystemeCentral,
	estSystemeDivise,
} from "./chauffage.systeme.common.js";

import {
	type ParMois,
	NonApplicable,
	common,
	batiment,
	chauffage,
} from "../common.js";

import {
	estApplicable,
	uneDeCesConditions,
	pourChaqueMois,
	sommeDeChaqueMois,
	toutesCesConditions,
} from "../../mecanisms/index.js";

type Scope = chauffage.installation.Installation;

function bch(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(
		ctx.get("chauffage . installation . bch . j", scope),
	);
}

function bch_j(ctx: Context, scope: Scope): ParMois<number> {
	const becs = ctx.get("chauffage . bch . j");
	const rdim = ctx.get("chauffage . installation . rdim", scope);
	return pourChaqueMois((m) => becs[m] * rdim);
}

function rdim(ctx: Context, scope: Scope): number {
	const surface_thermique = ctx.get("chauffage . surface thermique");
	return surface_thermique > 0 ? scope.surface / surface_thermique : 0;
}

function pch(ctx: Context, scope: Scope): number {
	const pch = ctx.get("chauffage . pch");
	const rdim = ctx.get("chauffage . installation . rdim", scope);
	return pch * rdim;
}

function fch(ctx: Context, scope: Scope): number {
	if (
		uneDeCesConditions(
			ctx.get("chauffage . installation . solaire", scope) === false,
			ctx.get("batiment . type") === batiment.TypeBatiment.enum.immeuble,
		)
	)
		return 0;

	const fch_saisi = ctx.get("chauffage . installation . fch saisi", scope);
	if (estApplicable(fch_saisi) && fch_saisi) return fch_saisi;

	switch (ctx.get("climat . zone climatique")) {
		case common.ZoneClimatique.enum.H1a:
			return 0.25;
		case common.ZoneClimatique.enum.H1b:
			return 0.22;
		case common.ZoneClimatique.enum.H1c:
			return 0.28;
		case common.ZoneClimatique.enum.H2a:
			return 0.34;
		case common.ZoneClimatique.enum.H2b:
			return 0.33;
		case common.ZoneClimatique.enum.H2c:
			return 0.38;
		case common.ZoneClimatique.enum.H2d:
			return 0.39;
		case common.ZoneClimatique.enum.H3:
			return 0.52;
	}
}

function fch_saisi(ctx: Context, scope: Scope): number | null | NonApplicable {
	return ctx.get("chauffage . installation . solaire", scope)
		? (scope.solaire_thermique?.fch ?? null)
		: NonApplicable;
}

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/46
 */
function effet_joule(ctx: Context, scope: Scope): boolean {
	switch (ctx.get("chauffage . installation . type", scope)) {
		case chauffage.TypeChauffage.enum.central:
			return ctx
				.get("chauffage . installation . systemes . central", scope)
				.some((s) => {
					const energie = ctx.get(
						"chauffage . generateur . energie",
						s.generateur,
					);
					return energie === common.Energie.enum.electricite;
				});
		case chauffage.TypeChauffage.enum.divise: {
			const systemes = ctx.get("chauffage . installation . systemes", scope);
			const systemes_electrique = ctx
				.get("chauffage . installation . systemes", scope)
				.filter(
					(s) =>
						ctx.get("chauffage . generateur . energie", s.generateur) ===
						common.Energie.enum.electricite,
				);
			return systemes_electrique.length > systemes.length / 2;
		}
	}
}

function mixte(ctx: Context, scope: Scope): boolean {
	return toutesCesConditions(
		ctx.get("chauffage . installation . systemes . central . collectif", scope)
			.length > 0,
		ctx.get("chauffage . installation . systemes . central . individuel", scope)
			.length > 0,
	);
}

function type(ctx: Context, scope: Scope): chauffage.TypeChauffage {
	return ctx.get("chauffage . installation . systemes . central", scope)
		.length > 0
		? chauffage.TypeChauffage.enum.central
		: chauffage.TypeChauffage.enum.divise;
}

function surface(ctx: Context, scope: Scope): number {
	return scope.surface;
}

function solaire(ctx: Context, scope: Scope): boolean {
	return scope.solaire_thermique !== null;
}

function comptage_individuel(ctx: Context, scope: Scope): boolean {
	return scope.comptage_individuel ?? true;
}

function systemes(
	ctx: Context,
	scope: Scope,
): Array<{
	installation: chauffage.installation.Installation;
	generateur: chauffage.generateur.Generateur;
	systeme: chauffage.systeme.Systeme;
}> {
	return scope.systemes.map((s) => ({
		installation: scope,
		systeme: s,
		generateur: chauffage.findGenerateur(
			s.generateur_id,
			ctx.situation.chauffage,
		),
	}));
}

function systemes_combustion(
	ctx: Context,
	scope: Scope,
): ReturnType<typeof systemes> {
	return ctx
		.get("chauffage . installation . systemes", scope)
		.filter((s) => estGenerateurCombustion(s.generateur));
}

function systemes_divise(
	ctx: Context,
	scope: Scope,
): ReturnType<typeof systemes> {
	return ctx
		.get("chauffage . installation . systemes", scope)
		.filter((s) => estSystemeDivise(s));
}

function systemes_central(
	ctx: Context,
	scope: Scope,
): ReturnType<typeof systemes> {
	return ctx
		.get("chauffage . installation . systemes", scope)
		.filter((s) => estSystemeCentral(s));
}

function systemes_central_individuel(
	ctx: Context,
	scope: Scope,
): ReturnType<typeof systemes> {
	return ctx
		.get("chauffage . installation . systemes . central", scope)
		.filter(
			(s) => !ctx.get("chauffage . generateur . collectif", s.generateur),
		);
}

function systemes_central_collectif(
	ctx: Context,
	scope: Scope,
): ReturnType<typeof systemes> {
	return ctx
		.get("chauffage . installation . systemes . central", scope)
		.filter((s) => ctx.get("chauffage . generateur . collectif", s.generateur));
}

export default {
	"chauffage . installation . bch": bch,
	"chauffage . installation . bch . j": bch_j,
	"chauffage . installation . rdim": rdim,
	"chauffage . installation . pch": pch,
	"chauffage . installation . fch": fch,
	"chauffage . installation . fch saisi": fch_saisi,
	"chauffage . installation . effet joule": effet_joule,
	"chauffage . installation . mixte": mixte,
	"chauffage . installation . type": type,
	"chauffage . installation . surface": surface,
	"chauffage . installation . solaire": solaire,
	"chauffage . installation . comptage individuel": comptage_individuel,
	"chauffage . installation . systemes": systemes,
	"chauffage . installation . systemes . combustion": systemes_combustion,
	"chauffage . installation . systemes . divise": systemes_divise,
	"chauffage . installation . systemes . central": systemes_central,
	"chauffage . installation . systemes . central . individuel":
		systemes_central_individuel,
	"chauffage . installation . systemes . central . collectif":
		systemes_central_collectif,
};
