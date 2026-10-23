import * as models from "@open-dpe-logement/schemas";
import type { Context } from "../../../core/context.js";
import * as constants from "../../temp/constants.js";
import { type GenerateurInput, create_input } from "./input.js";
import * as formulas from "./formulas.js";
import { NAMESPACE, RULES } from "./constants.js";

export const REGISTRY = {
	[NAMESPACE]: {
		[RULES.consommations]: consommations,
		[RULES.cecs]: cecs,
		[RULES.cecs_elec]: cecs_elec,
		[RULES.caux_gen]: caux_gen,
		[RULES.caux_gen_enr]: caux_gen_enr,
		[RULES.rdim]: rdim,
		[RULES.pn]: pn,
		[RULES.pdim]: pdim,
		[RULES.pecs]: pecs,
		[RULES.paux]: paux,
		[RULES.cop]: cop,
		[RULES.combustion]: combustion,
		[RULES.cr]: cr,
		[RULES.qgw]: qgw,
		[RULES.qgen]: qgen,
	},
};

type Generateur = models.ecs.generateur.Generateur;

export function consommations(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_consommations> {
	return ctx.register(NAMESPACE, RULES.consommations, item, () =>
		formulas.calcule_consommations({
			consommations: _systemes(ctx, item).map((s) =>
				ctx.resolve(
					constants.ecs.systeme.NAMESPACE,
					constants.ecs.systeme.RULES.consommations,
					s,
				),
			),
			caux_gen: caux_gen(ctx, item),
			caux_gen_enr: caux_gen_enr(ctx, item),
		}),
	);
}

export function cecs(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_cecs> {
	return ctx.register(NAMESPACE, RULES.cecs, item, () =>
		formulas.calcule_cecs({
			cecs: _systemes(ctx, item).map((s) =>
				ctx.resolve(
					constants.ecs.systeme.NAMESPACE,
					constants.ecs.systeme.RULES.cecs,
					s,
				),
			),
		}),
	);
}

export function cecs_elec(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_cecs_elec> {
	return ctx.register(NAMESPACE, RULES.cecs_elec, item, () =>
		formulas.calcule_cecs_elec({
			cecs_elec: _systemes(ctx, item).map((s) =>
				ctx.resolve(
					constants.ecs.systeme.NAMESPACE,
					constants.ecs.systeme.RULES.cecs_elec,
					s,
				),
			),
		}),
	);
}

export function caux_gen(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_caux_gen> {
	return ctx.register(NAMESPACE, RULES.caux_gen, item, () =>
		formulas.calcule_caux_gen({
			becs: ctx.resolve(constants.ecs.NAMESPACE, constants.ecs.RULES.becs),
			pn: pn(ctx, item),
			paux: paux(ctx, item),
			rdim: rdim(ctx, item),
		}),
	);
}

export function caux_gen_enr(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_caux_gen_enr> {
	return ctx.register(NAMESPACE, RULES.caux_gen_enr, item, () =>
		formulas.calcule_caux_gen_enr({
			celec: ctx.resolve(
				constants.production.NAMESPACE,
				constants.production.RULES.celec,
			),
			celec_ac: ctx.resolve(
				constants.production.NAMESPACE,
				constants.production.RULES.celec_ac,
			),
			caux_gen: caux_gen(ctx, item),
		}),
	);
}

export function rdim(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_rdim> {
	return ctx.register(NAMESPACE, RULES.rdim, item, () =>
		formulas.calcule_rdim({
			systemes: _systemes(ctx, item).map((s) => ({
				rdim: ctx.resolve(
					constants.ecs.systeme.NAMESPACE,
					constants.ecs.systeme.RULES.rdim,
					s,
				),
				rdim_installation: ctx.resolve(
					constants.ecs.installation.NAMESPACE,
					constants.ecs.installation.RULES.rdim,
					s.installation,
				),
			})),
		}),
	);
}

export function pn(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_pn> {
	return ctx.register(NAMESPACE, RULES.pn, item, () =>
		formulas.calcule_pn({
			...input(ctx, item),
			pdim: pdim(ctx, item),
		}),
	);
}

export function pdim(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_pdim> {
	return ctx.register(NAMESPACE, RULES.pdim, item, () =>
		formulas.calcule_pdim({
			pecs: pecs(ctx, item),
			pch: item.position.generateur_mixte_id
				? ctx.resolve(
						constants.chauffage.generateur.NAMESPACE,
						constants.chauffage.generateur.RULES.pch,
						models.chauffage.findGenerateur(
							item.position.generateur_mixte_id,
							ctx.diagnostic.chauffage,
						),
					)
				: null,
		}),
	);
}

export function pecs(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_pecs> {
	return ctx.register(NAMESPACE, RULES.pecs, item, () =>
		formulas.calcule_pecs(input(ctx, item)),
	);
}

export function paux(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_paux> {
	return ctx.register(NAMESPACE, RULES.paux, item, () =>
		formulas.calcule_paux({
			...input(ctx, item),
			pn: pn(ctx, item),
		}),
	);
}

export function cop(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_cop> | null {
	return ctx.register(NAMESPACE, RULES.cop, item, () => {
		switch (true) {
			case models.ecs.generateur.isChauffeEauThermodynamique(item):
			case models.ecs.generateur.isPacDoubleService(item):
			case models.ecs.generateur.isPacDoubleServiceHybride(item):
				return formulas.calcule_cop({
					...input(ctx, item),
					zone_climatique: ctx.resolve(
						constants.climat.NAMESPACE,
						constants.climat.RULES.zone_climatique,
					),
				});

			default:
				return null;
		}
	});
}

export function combustion(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_combustion> | null {
	return ctx.register(NAMESPACE, RULES.combustion, item, () => {
		switch (true) {
			case models.ecs.generateur.isChaudiereCombustion(item):
			case models.ecs.generateur.isPoeleBoisBouilleur(item):
			case models.ecs.generateur.isChauffeEauGaz(item):
			case models.ecs.generateur.isPacDoubleServiceHybride(item):
			case models.ecs.generateur.isGenerateurCollectifInconnu(item):
				return formulas.calcule_combustion({
					...input(ctx, item),
					pn: pn(ctx, item),
				});

			default:
				return null;
		}
	});
}

export function cr(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_cr> {
	return ctx.register(NAMESPACE, RULES.cr, item, () =>
		formulas.calcule_cr(input(ctx, item)),
	);
}

export function qgw(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_qgw> {
	return ctx.register(NAMESPACE, RULES.qgw, item, () =>
		formulas.calcule_qgw({
			...input(ctx, item),
			cr: cr(ctx, item),
		}),
	);
}

export function qgen(
	ctx: Context,
	item: Generateur,
): ReturnType<typeof formulas.calcule_qgen> {
	return ctx.register(NAMESPACE, RULES.qgen, item, () =>
		formulas.calcule_qgen({
			...input(ctx, item),
			qp0: combustion(ctx, item)?.qp0 ?? 0,
		}),
	);
}

export function input(ctx: Context, item: Generateur): GenerateurInput {
	return ctx.once(NAMESPACE, "input", item, () =>
		create_input({ generateur: item, diagnostic: ctx.diagnostic }),
	);
}

function _systemes(ctx: Context, item: Generateur) {
	return ctx.once(NAMESPACE, "systemes", item, () =>
		ctx.diagnostic.ecs.installations.flatMap((i) =>
			i.systemes
				.filter((s) => s.generateur_id === item.id)
				.map((s) => ({
					...s,
					installation: i,
				})),
		),
	);
}
