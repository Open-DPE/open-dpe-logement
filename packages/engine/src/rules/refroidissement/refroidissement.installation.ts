import { type Context } from "../../core.js";
import { type ParMois, common, refroidissement } from "../common.js";
import {
	pourChaqueMois,
	somme,
	sommeDeChaqueMois,
} from "../../mecanisms/index.js";

type Scope = refroidissement.installation.Installation;

function consommations(ctx: Context, scope: Scope): Array<common.Consommation> {
	return [
		...ctx
			.get("refroidissement . installation . systemes", scope)
			.flatMap((i) => ctx.get("refroidissement . systeme . consommations", i)),
	];
}

function bfr(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(
		ctx.get("refroidissement . installation . bfr . j", scope),
	);
}

function bfr_j(ctx: Context, scope: Scope): ParMois<number> {
	const bfr = ctx.get("refroidissement . bfr . j");
	const rdim = ctx.get("refroidissement . installation . rdim", scope);
	return pourChaqueMois((m) => bfr[m] * rdim);
}

function caux(ctx: Context, scope: Scope): number {
	return somme(
		...ctx
			.get("refroidissement . installation . systemes", scope)
			.map((i) => ctx.get("refroidissement . systeme . caux", i)),
	);
}

function rdim(ctx: Context, scope: Scope): number {
	const surface_thermique = ctx.get("refroidissement . surface thermique");
	const surface = ctx.get("refroidissement . installation . surface", scope);
	return surface_thermique ? surface / surface_thermique : 0;
}

function surface(ctx: Context, scope: Scope): number {
	return scope.surface;
}

function systemes(
	ctx: Context,
	scope: Scope,
): Array<{
	installation: refroidissement.installation.Installation;
	generateur: refroidissement.generateur.Generateur;
}> {
	return scope.systemes.flatMap((s) => ({
		installation: scope,
		generateur: refroidissement.findGenerateur(
			s.generateur_id,
			ctx.situation.refroidissement,
		),
	}));
}

export default {
	"refroidissement . installation . consommations": consommations,
	"refroidissement . installation . bfr": bfr,
	"refroidissement . installation . bfr . j": bfr_j,
	"refroidissement . installation . caux": caux,
	"refroidissement . installation . rdim": rdim,
	"refroidissement . installation . surface": surface,
	"refroidissement . installation . systemes": systemes,
};
