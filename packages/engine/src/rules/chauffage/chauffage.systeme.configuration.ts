import { type Context } from "../../core.js";
import { type ParMois, NonApplicable, chauffage } from "../common.js";

import {
	estApplicable,
	pourChaqueMois,
	somme,
	sommeDeChaqueMois,
	toutesCesConditions,
	uneDeCesConditions,
} from "../../mecanisms/index.js";


type Scope = {
	systeme: chauffage.systeme.Systeme;
	generateur: chauffage.generateur.Generateur;
	installation: chauffage.installation.Installation;
};

function bch(ctx: Context, scope: Scope): number {
	return sommeDeChaqueMois(
		ctx.get("chauffage . systeme . configuration . bch . j", scope),
	);
}

function bch_j(ctx: Context, scope: Scope): ParMois<number> {
	const { installation } = scope;
	const bch = ctx.get("chauffage . installation . bch . j", installation);

	if (!ctx.get("chauffage . installation . mixte", installation)) return bch;

	const dh14 = ctx.get("chauffage . dh14");
	const dht = ctx.get("chauffage . systeme . configuration . dht", scope);
	return ctx.get("chauffage . generateur . collectif", scope.generateur)
		? pourChaqueMois((m) => bch[m] * (1 - dht[m] / dh14[m]))
		: pourChaqueMois((m) => bch[m] * (dht[m] / dh14[m]));
}

function rdim(ctx: Context, scope: Scope): number {
	let rdim: number | NonApplicable;
	rdim = ctx.get("chauffage . systeme . configuration . rdim . base", scope);
	if (estApplicable(rdim)) return rdim;
	rdim = ctx.get("chauffage . systeme . configuration . rdim . releve", scope);
	if (estApplicable(rdim)) return rdim;
	rdim = ctx.get("chauffage . systeme . configuration . rdim . appoint", scope);
	if (estApplicable(rdim)) return rdim;
	throw new ValeurNonApplicableError(ctx, scope);
}

function rdim_base(ctx: Context, scope: Scope): number | NonApplicable {
	const role = ctx.get("chauffage . systeme . configuration . role", scope);
	if (role !== chauffage.systeme.Role.enum.base) return NonApplicable;

	const bases = ctx.get(
		"chauffage . systeme . configuration . systemes . base",
		scope,
	);
	const releve = somme(
		...ctx
			.get("chauffage . systeme . configuration . systemes . releve", scope)
			.map((s) => ctx.get("chauffage . systeme . configuration . rdim", s)),
	);
	const appoint = somme(
		...ctx
			.get("chauffage . systeme . configuration . systemes . appoint", scope)
			.map((s) => ctx.get("chauffage . systeme . configuration . rdim", s)),
	);

	return ((1 - (releve + appoint)) * 1) / (bases.length + 1);
}

function rdim_releve(ctx: Context, scope: Scope): number | NonApplicable {
	const role = ctx.get("chauffage . systeme . configuration . role", scope);
	if (role !== chauffage.systeme.Role.enum.releve) return NonApplicable;

	const releves = ctx.get(
		"chauffage . systeme . configuration . systemes . releve",
		scope,
	);
	const appoint = somme(
		...ctx
			.get("chauffage . systeme . configuration . systemes . appoint", scope)
			.map((s) => ctx.get("chauffage . systeme . configuration . rdim", s)),
	);

	return ctx.get(
		"chauffage . systeme . configuration . role . releve . pac",
		scope,
	)
		? ((1 - appoint) * 0.2 * 1) / (releves.length + 1)
		: ((1 - appoint) * 0.25 * 1) / (releves.length + 1);
}

function rdim_appoint(ctx: Context, scope: Scope): number | NonApplicable {
	const role = ctx.get("chauffage . systeme . configuration . role", scope);
	if (role !== chauffage.systeme.Role.enum.appoint) return NonApplicable;

	const systemes = ctx.get(
		"chauffage . systeme . configuration . systemes . appoint",
		scope,
	);
	return (0.25 * 1) / (systemes.length + 1);
}

function role(ctx: Context, scope: Scope): chauffage.systeme.Role {
	switch (true) {
		case toutesCesConditions(
			ctx.get("chauffage . systeme . type", scope) ===
				chauffage.TypeChauffage.enum.divise,
			ctx.get("chauffage . systeme . configuration . systemes . central", scope)
				.length > 0,
		):
			return chauffage.systeme.Role.enum.appoint;

		case uneDeCesConditions(
			ctx.get(
				"chauffage . systeme . configuration . role . releve . chaudiere bois",
				scope,
			),
			ctx.get(
				"chauffage . systeme . configuration . role . releve . pac",
				scope,
			),
		):
			return chauffage.systeme.Role.enum.releve;

		default:
			return chauffage.systeme.Role.enum.base;
	}
}

function role_releve_chaudiere_bois(ctx: Context, scope: Scope): boolean {
	const categorie = ctx.get(
		"chauffage . generateur . categorie",
		scope.generateur,
	);
	return toutesCesConditions(
		ctx.get(
			"chauffage . systeme . configuration . systemes . chaudiere bois",
			scope,
		).length > 0,
		uneDeCesConditions(
			categorie === CategorieGenerateurChauffage.chaudiere_combustion,
			categorie === CategorieGenerateurChauffage.chaudiere_electrique,
			categorie === CategorieGenerateurChauffage.pac,
			categorie === CategorieGenerateurChauffage.pac_hybride,
		),
	);
}

function role_releve_pac(ctx: Context, scope: Scope): boolean {
	const categorie = ctx.get(
		"chauffage . generateur . categorie",
		scope.generateur,
	);
	return toutesCesConditions(
		ctx.get("chauffage . systeme . configuration . systemes . pac", scope)
			.length > 0,
		uneDeCesConditions(
			categorie === CategorieGenerateurChauffage.chaudiere_combustion,
			categorie === CategorieGenerateurChauffage.chaudiere_electrique,
		),
	);
}

function pe(ctx: Context, scope: Scope): number {
	const rd = ctx.get("chauffage . systeme . rd", scope);
	const re = ctx.get("chauffage . systeme . re", scope);
	const rr = ctx.get("chauffage . systeme . rr", scope);
	const pn = ctx.get("chauffage . generateur . pn", scope.generateur);
	return pn * rd * re * rr;
}

function dht(ctx: Context, scope: Scope): ParMois<number> {
	const tbase = ctx.get("climat . tbase");
	const nref = ctx.get("chauffage . nref");
	const text = ctx.get("chauffage . text");
	const t = ctx.get("chauffage . systeme . configuration . t", scope);
	return pourChaqueMois((m) => {
		if (!text[m]) return 0;
		if (t[m] === tbase) return 0;
		if (text[m] === tbase) return 0;
		const x = 0.5 * ((t[m] - tbase) / (text[m] - tbase));
		let dht = nref[m] * (text[m] - tbase) * x ** 5;
		dht *= 14 - 28 * x + 20 * x ** 2 - 5 * x ** 3;
		return dht;
	});
}

function t(ctx: Context, scope: Scope): ParMois<number> {
	const bch = ctx.get("chauffage . installation . bch . j", scope.installation);
	const dh14 = ctx.get("chauffage . dh14");
	const pe = ctx.get("chauffage . systeme . configuration . pe", scope);
	return pourChaqueMois((m) => (bch[m] ? 14 - (pe * dh14[m]) / bch[m] : 0));
}

function systemes(
	ctx: Context,
	scope: Scope,
): Array<{
	systeme: chauffage.systeme.Systeme;
	generateur: chauffage.generateur.Generateur;
	installation: chauffage.installation.Installation;
}> {
	const { systeme, installation } = scope;
	const collectif = ctx.get(
		"chauffage . generateur . collectif",
		scope.generateur,
	);
	return ctx
		.get("chauffage . installation . systemes", installation)
		.filter(
			(s) =>
				s.systeme.id !== systeme.id &&
				collectif ===
					ctx.get("chauffage . generateur . collectif", s.generateur),
		);
}

function systemes_base(
	ctx: Context,
	scope: Scope,
): ReturnType<typeof systemes> {
	return ctx
		.get("chauffage . systeme . configuration . systemes", scope)
		.filter(
			(s) =>
				ctx.get("chauffage . systeme . configuration . role", s) ===
				chauffage.systeme.Role.enum.base,
		);
}

function systemes_releve(
	ctx: Context,
	scope: Scope,
): ReturnType<typeof systemes> {
	return ctx
		.get("chauffage . systeme . configuration . systemes", scope)
		.filter(
			(s) =>
				ctx.get("chauffage . systeme . configuration . role", s) ===
				chauffage.systeme.Role.enum.releve,
		);
}

function systemes_appoint(
	ctx: Context,
	scope: Scope,
): ReturnType<typeof systemes> {
	return ctx
		.get("chauffage . systeme . configuration . systemes", scope)
		.filter(
			(s) =>
				ctx.get("chauffage . systeme . configuration . role", s) ===
				chauffage.systeme.Role.enum.appoint,
		);
}

function systemes_central(
	ctx: Context,
	scope: Scope,
): ReturnType<typeof systemes> {
	return ctx
		.get("chauffage . systeme . configuration . systemes", scope)
		.filter(
			(s) =>
				ctx.get("chauffage . systeme . type", s) ===
				chauffage.TypeChauffage.enum.central,
		);
}

function systemes_divise(
	ctx: Context,
	scope: Scope,
): ReturnType<typeof systemes> {
	return ctx
		.get("chauffage . systeme . configuration . systemes", scope)
		.filter(
			(s) =>
				ctx.get("chauffage . systeme . type", s) ===
				chauffage.TypeChauffage.enum.divise,
		);
}

function systemes_pac(ctx: Context, scope: Scope): ReturnType<typeof systemes> {
	return ctx
		.get("chauffage . systeme . configuration . systemes . central", scope)
		.filter((s) => {
			const categorie = ctx.get(
				"chauffage . generateur . categorie",
				s.generateur,
			);
			return uneDeCesConditions(
				categorie === CategorieGenerateurChauffage.pac,
				categorie === CategorieGenerateurChauffage.pac_hybride,
			);
		});
}

function systemes_chaudiere(
	ctx: Context,
	scope: Scope,
): ReturnType<typeof systemes> {
	return ctx
		.get("chauffage . systeme . configuration . systemes . central", scope)
		.filter((s) => {
			const categorie = ctx.get(
				"chauffage . generateur . categorie",
				s.generateur,
			);
			return uneDeCesConditions(
				categorie === CategorieGenerateurChauffage.chaudiere_combustion,
				categorie === CategorieGenerateurChauffage.chaudiere_electrique,
			);
		});
}

function systemes_chaudiere_bois(
	ctx: Context,
	scope: Scope,
): ReturnType<typeof systemes> {
	return ctx
		.get("chauffage . systeme . configuration . systemes . central", scope)
		.filter((s) => {
			const categorie = ctx.get(
				"chauffage . generateur . categorie",
				s.generateur,
			);
			return uneDeCesConditions(
				categorie === CategorieGenerateurChauffage.chaudiere_bois,
				categorie === CategorieGenerateurChauffage.poele_bouilleur,
			);
		});
}

export default {
	"chauffage . systeme . configuration . bch": bch,
	"chauffage . systeme . configuration . bch . j": bch_j,
	"chauffage . systeme . configuration . rdim": rdim,
	"chauffage . systeme . configuration . rdim . base": rdim_base,
	"chauffage . systeme . configuration . rdim . releve": rdim_releve,
	"chauffage . systeme . configuration . rdim . appoint": rdim_appoint,
	"chauffage . systeme . configuration . role": role,
	"chauffage . systeme . configuration . role . releve . chaudiere bois":
		role_releve_chaudiere_bois,
	"chauffage . systeme . configuration . role . releve . pac": role_releve_pac,
	"chauffage . systeme . configuration . pe": pe,
	"chauffage . systeme . configuration . dht": dht,
	"chauffage . systeme . configuration . t": t,
	"chauffage . systeme . configuration . systemes": systemes,
	"chauffage . systeme . configuration . systemes . base": systemes_base,
	"chauffage . systeme . configuration . systemes . releve": systemes_releve,
	"chauffage . systeme . configuration . systemes . appoint": systemes_appoint,
	"chauffage . systeme . configuration . systemes . central": systemes_central,
	"chauffage . systeme . configuration . systemes . divise": systemes_divise,
	"chauffage . systeme . configuration . systemes . pac": systemes_pac,
	"chauffage . systeme . configuration . systemes . chaudiere":
		systemes_chaudiere,
	"chauffage . systeme . configuration . systemes . chaudiere bois":
		systemes_chaudiere_bois,
};
