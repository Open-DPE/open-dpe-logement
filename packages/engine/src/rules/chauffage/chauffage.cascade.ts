import { type Context } from "../../core.js";
import { chauffage } from "../common.js";
import { somme } from "../../mecanisms/index.js";

type Scope = chauffage.cascade.Cascade;

type Generateurs = [
	chauffage.generateur.Generateur,
	chauffage.generateur.Generateur,
	...chauffage.generateur.Generateur[],
];

function pn(ctx: Context, scope: Scope): number {
	return somme(
		...ctx
			.get("chauffage . cascade . generateurs", scope)
			.map((g) => ctx.get("chauffage . generateur . pn", g)),
	);
}

function pn_1(ctx: Context, scope: Scope): number {
	const pn_cascade = ctx.get("chauffage . cascade . pn", scope);
	const generateur_1 = ctx.get("chauffage . cascade . generateur 1", scope);
	const generateur_2 = ctx.get("chauffage . cascade . generateur 2", scope);
	const pn_1 = ctx.get("chauffage . generateur . pn", generateur_1);
	const pn_2 = ctx.get("chauffage . generateur . pn", generateur_2);
	return pn_cascade * (pn_1 / (pn_1 + pn_2));
}

function pn_2(ctx: Context, scope: Scope): number {
	const pn_cascade = ctx.get("chauffage . cascade . pn", scope);
	const generateur_1 = ctx.get("chauffage . cascade . generateur 1", scope);
	const generateur_2 = ctx.get("chauffage . cascade . generateur 2", scope);
	const pn_1 = ctx.get("chauffage . generateur . pn", generateur_1);
	const pn_2 = ctx.get("chauffage . generateur . pn", generateur_2);
	return pn_cascade * (pn_2 / (pn_1 + pn_2));
}

function prel_1(ctx: Context, scope: Scope): number {
	const pn_1 = ctx.get("chauffage . cascade . pn 1", scope);
	const pn_2 = ctx.get("chauffage . cascade . pn 2", scope);
	return pn_1 / (pn_1 + pn_2);
}

function prel_2(ctx: Context, scope: Scope): number {
	const pn_1 = ctx.get("chauffage . cascade . pn 1", scope);
	const pn_2 = ctx.get("chauffage . cascade . pn 2", scope);
	return pn_2 / (pn_1 + pn_2);
}

function priorite(ctx: Context, scope: Scope): boolean {
	return scope.priorite ?? false;
}

function generateurs(ctx: Context, scope: Scope): Generateurs {
	return scope.generateurs.map((g) =>
		chauffage.findGenerateur(g, ctx.situation.chauffage),
	) as Generateurs;
}

function generateur_1(
	ctx: Context,
	scope: Scope,
): chauffage.generateur.Generateur {
	return ctx.get("chauffage . cascade . generateurs", scope)[0];
}

function generateur_2(
	ctx: Context,
	scope: Scope,
): chauffage.generateur.Generateur {
	return ctx.get("chauffage . cascade . generateurs", scope)[1];
}

export default {
	"chauffage . cascade . pn": pn,
	"chauffage . cascade . pn 1": pn_1,
	"chauffage . cascade . pn 2": pn_2,
	"chauffage . cascade . prel 1": prel_1,
	"chauffage . cascade . prel 2": prel_2,
	"chauffage . cascade . priorite": priorite,
	"chauffage . cascade . generateurs": generateurs,
	"chauffage . cascade . generateur 1": generateur_1,
	"chauffage . cascade . generateur 2": generateur_2,
};
