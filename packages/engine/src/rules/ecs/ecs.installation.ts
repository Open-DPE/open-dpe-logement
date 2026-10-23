import { type Context } from "../../core.js";
import { type ParMois, NonApplicable, ecs } from "../common.js";

import {
	estApplicable,
	pourChaqueMois,
	somme,
	sommeDeChaqueMois,
	valeurForfaitaire,
} from "../../mecanisms/index.js";

type Scope = ecs.installation.Installation;

function becs(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(ctx.get("ecs . installation . becs . j", scope));
}

function becs_j(ctx: Context, scope: Scope): ParMois<number> {
	const becs = ctx.get("ecs . becs . j");
	const rdim = ctx.get("ecs . installation . rdim", scope);
	return pourChaqueMois((mois) => becs[mois] * rdim);
}

function rdim(ctx: Context, scope: Scope): number {
	const surface_ecs = ctx.get("ecs . surface");
	const surface = ctx.get("ecs . installation . surface", scope);
	return surface_ecs ? surface / surface_ecs : 0;
}

function fecs(ctx: Context, scope: Scope): number {
	if (!ctx.get("ecs . installation . solaire", scope)) return 0;

	const fecs_saisi = ctx.get(
		"ecs . installation . solaire . fecs saisi",
		scope,
	);

	return estApplicable(fecs_saisi) && fecs_saisi
		? fecs_saisi
		: valeurForfaitaire({
				ctx: ctx,
				table: "ecs . fecs",
				valeur: "fecs",
				criteres: {
					type_batiment: ctx.get("batiment . type"),
					zone_climatique: ctx.get("climat . zone climatique"),
					usage_solaire: ctx.get("ecs . installation . solaire . usage", scope),
					anciennete_installation: ctx.get(
						"ecs . installation . solaire . anciennete installation",
						scope,
					),
				},
			});
}

function qdw(ctx: Context, scope: Scope): number {
	return somme(
		...ctx
			.get("ecs . installation . systemes", scope)
			.map((s) => ctx.get("ecs . systeme . qdw", s)),
	);
}

function qdw_ind_vc(ctx: Context, scope: Scope): number {
	return somme(
		...ctx
			.get("ecs . installation . systemes", scope)
			.map((s) => ctx.get("ecs . systeme . qdw ind vc", s)),
	);
}

function qdw_col_vc(ctx: Context, scope: Scope): number {
	return somme(
		...ctx
			.get("ecs . installation . systemes", scope)
			.map((s) => ctx.get("ecs . systeme . qdw col vc", s)),
	);
}

function qdw_col_hvc(ctx: Context, scope: Scope): number {
	return somme(
		...ctx
			.get("ecs . installation . systemes", scope)
			.map((s) => ctx.get("ecs . systeme . qdw col hvc", s)),
	);
}

function surface(ctx: Context, scope: Scope): number {
	return scope.surface;
}

function solaire(ctx: Context, scope: Scope): boolean {
	return scope.solaire_thermique !== null;
}

function usage_solaire(
	ctx: Context,
	scope: Scope,
): ecs.installation.UsageSolaire | NonApplicable {
	return scope.solaire_thermique?.usage ?? NonApplicable;
}

function annee_installation_solaire(
	ctx: Context,
	scope: Scope,
): number | NonApplicable {
	return scope.solaire_thermique
		? (scope.solaire_thermique.annee_installation ??
				ctx.get("batiment . annee construction"))
		: NonApplicable;
}

function anciennete_installation_solaire(
	ctx: Context,
	scope: Scope,
): number | NonApplicable {
	const annee_installation = ctx.get(
		"ecs . installation . solaire . annee installation",
		scope,
	);

	return estApplicable(annee_installation)
		? ctx.annee - annee_installation
		: NonApplicable;
}

function fecs_saisi(ctx: Context, scope: Scope): number | null | NonApplicable {
	return scope.solaire_thermique ? scope.solaire_thermique.fecs : NonApplicable;
}

function systemes(
	ctx: Context,
	scope: Scope,
): Array<{
	installation: ecs.installation.Installation;
	generateur: ecs.generateur.Generateur;
	systeme: ecs.systeme.Systeme;
}> {
	return scope.systemes.map((systeme) => ({
		installation: scope,
		systeme,
		generateur: ecs.findGenerateur(systeme.generateur_id, ctx.situation.ecs),
	}));
}

export default {
	"ecs . installation . becs": becs,
	"ecs . installation . becs . j": becs_j,
	"ecs . installation . rdim": rdim,
	"ecs . installation . fecs": fecs,
	"ecs . installation . qdw": qdw,
	"ecs . installation . qdw ind vc": qdw_ind_vc,
	"ecs . installation . qdw col vc": qdw_col_vc,
	"ecs . installation . qdw col hvc": qdw_col_hvc,
	"ecs . installation . surface": surface,
	"ecs . installation . solaire": solaire,
	"ecs . installation . solaire . usage": usage_solaire,
	"ecs . installation . solaire . annee installation":
		annee_installation_solaire,
	"ecs . installation . solaire . anciennete installation":
		anciennete_installation_solaire,
	"ecs . installation . solaire . fecs saisi": fecs_saisi,
	"ecs . installation . systemes": systemes,
};
