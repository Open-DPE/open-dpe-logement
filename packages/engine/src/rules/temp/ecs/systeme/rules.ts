import * as models from "@open-dpe-logement/schemas";
import type { Context } from "../../../core/context.js";
import * as constants from "../../temp/constants.js";
import * as formulas from "./formulas.js";
import { NAMESPACE, RULES } from "./constants.js";
import { create_input, type SystemeInput } from "./input.js";

export const REGISTRY = {
	[NAMESPACE]: {
		[RULES.consommations]: consommations,
		[RULES.cecs]: cecs,
		[RULES.cecs_enr]: cecs_enr,
		[RULES.cecs_elec]: cecs_elec,
		[RULES.caux_dist]: caux_dist,
		[RULES.caux_dist_enr]: caux_dist_enr,
		[RULES.qcirb]: qcirb,
		[RULES.qtrac]: qtrac,
		[RULES.rdim]: rdim,
		[RULES.iecs]: iecs,
		[RULES.rendements]: rendements,
	},
};

type Systeme = models.ecs.systeme.Systeme;

export function consommations(
	ctx: Context,
	item: Systeme,
): ReturnType<typeof formulas.calcule_consommations> {
	return ctx.register(NAMESPACE, RULES.consommations, item, () => {
		return formulas.calcule_consommations({
			...input(ctx, item),
			cecs: cecs(ctx, item),
			cecs_enr: cecs_enr(ctx, item),
			caux_dist: caux_dist(ctx, item),
			caux_dist_enr: caux_dist_enr(ctx, item),
		});
	});
}

export function cecs(
	ctx: Context,
	item: Systeme,
): ReturnType<typeof formulas.calcule_cecs> {
	return ctx.register(NAMESPACE, RULES.cecs, item, () => {
		const installation = _installation(ctx, item);
		return formulas.calcule_cecs({
			becs: ctx.resolve(
				constants.ecs.installation.NAMESPACE,
				constants.ecs.installation.RULES.becs,
				installation,
			),
			fecs: ctx.resolve(
				constants.ecs.installation.NAMESPACE,
				constants.ecs.installation.RULES.fecs,
				installation,
			),
			rdim: rdim(ctx, item),
			iecs: iecs(ctx, item),
		});
	});
}

export function cecs_enr(
	ctx: Context,
	item: Systeme,
): ReturnType<typeof formulas.calcule_cecs_enr> {
	return ctx.register(NAMESPACE, RULES.cecs_enr, item, () =>
		formulas.calcule_cecs_enr({
			celec: ctx.resolve(
				constants.production.NAMESPACE,
				constants.production.RULES.celec,
			),
			celec_ac: ctx.resolve(
				constants.production.NAMESPACE,
				constants.production.RULES.celec_ac,
			),
			cecs_elec: cecs_elec(ctx, item),
		}),
	);
}

export function cecs_elec(
	ctx: Context,
	item: Systeme,
): ReturnType<typeof formulas.calcule_cecs_elec> {
	return ctx.register(NAMESPACE, RULES.cecs_elec, item, () => {
		const generateur = _generateur(ctx, item);
		return formulas.calcule_cecs_elec({
			...input(ctx, item),
			cecs: cecs(ctx, item),
		});
	});
}

export function caux_dist(
	ctx: Context,
	item: Systeme,
): ReturnType<typeof formulas.calcule_caux_dist> {
	return ctx.register(NAMESPACE, RULES.caux_dist, item, () =>
		formulas.calcule_caux_dist({
			qtrac: qtrac(ctx, item),
			qcirb: qcirb(ctx, item),
		}),
	);
}

export function caux_dist_enr(
	ctx: Context,
	item: Systeme,
): ReturnType<typeof formulas.calcule_caux_dist_enr> {
	return ctx.register(NAMESPACE, RULES.caux_dist_enr, item, () =>
		formulas.calcule_caux_dist_enr({
			celec: ctx.resolve(
				constants.production.NAMESPACE,
				constants.production.RULES.celec,
			),
			celec_ac: ctx.resolve(
				constants.production.NAMESPACE,
				constants.production.RULES.celec_ac,
			),
			caux_dist: caux_dist(ctx, item),
		}),
	);
}

export function qcirb(
	ctx: Context,
	item: Systeme,
): ReturnType<typeof formulas.calcule_qcirb> {
	return ctx.register(NAMESPACE, RULES.qcirb, item, () => {
		const installation = _installation(ctx, item);
		return formulas.calcule_qcirb({
			...input(ctx, item),
			nj: ctx.resolve(constants.climat.NAMESPACE, constants.climat.RULES.nj),
			qdw: ctx.resolve(
				constants.ecs.installation.NAMESPACE,
				constants.ecs.installation.RULES.qdw,
				installation,
			),
		});
	});
}

export function qtrac(
	ctx: Context,
	item: Systeme,
): ReturnType<typeof formulas.calcule_qtrac> {
	return ctx.register(NAMESPACE, RULES.qtrac, item, () => {
		return formulas.calcule_qtrac({
			...input(ctx, item),
			becs: ctx.resolve(
				constants.ecs.installation.NAMESPACE,
				constants.ecs.installation.RULES.becs,
				_installation(ctx, item),
			),
		});
	});
}

export function rdim(
	ctx: Context,
	item: Systeme,
): ReturnType<typeof formulas.calcule_rdim> {
	return ctx.register(NAMESPACE, RULES.rdim, item, () =>
		formulas.calcule_rdim(input(ctx, item)),
	);
}

export function iecs(
	ctx: Context,
	item: Systeme,
): ReturnType<typeof formulas.calcule_iecs> {
	return ctx.register(NAMESPACE, RULES.iecs, item, () => {
		const v = rendements(ctx, item);
		return formulas.calcule_iecs({
			rd: v.rd,
			rs: v.rs,
			rg: v.rg,
			rgs: v.rgs,
		});
	});
}

export function rendements(ctx: Context, item: Systeme): formulas.Rendements {
	return ctx.register(NAMESPACE, RULES.rendements, item, () => {
		const installation = _installation(ctx, item);
		const generateur = _generateur(ctx, item);
		const conbustion = ctx.resolve(
			constants.ecs.generateur.NAMESPACE,
			constants.ecs.generateur.RULES.combustion,
			generateur,
		);

		const rd = formulas.calcule_rd(input(ctx, item));

		switch (true) {
			case models.ecs.generateur.isReseauChaleur(generateur):
			case models.ecs.generateur.isGenerateurMultiBatiment(generateur):
				return formulas.calcule_rendements_reseau_chaleur({
					...input(ctx, item),
					rd,
				});

			case models.ecs.generateur.isChaudiereCombustion(generateur):
			case models.ecs.generateur.isPoeleBoisBouilleur(generateur):
			case models.ecs.generateur.isPacDoubleServiceHybride(generateur):
			case models.ecs.generateur.isGenerateurCollectifInconnu(generateur):
				return formulas.calcule_rendements_chaudiere_mixte({
					rd,
					becs: ctx.resolve(
						constants.ecs.installation.NAMESPACE,
						constants.ecs.installation.RULES.becs,
						installation,
					),
					qgw: ctx.resolve(
						constants.ecs.generateur.NAMESPACE,
						constants.ecs.generateur.RULES.qgw,
						generateur,
					),
					rpn: conbustion?.rpn ?? 0,
					qp0: conbustion?.qp0 ?? 0,
					pveilleuse: conbustion?.pveilleuse ?? 0,
				});

			case models.ecs.generateur.isChauffeEauGaz(generateur):
				return formulas.calcule_rendements_chaudiere_mixte({
					rd,
					qgw: ctx.resolve(
						constants.ecs.generateur.NAMESPACE,
						constants.ecs.generateur.RULES.qgw,
						generateur,
					),
					rpn: conbustion?.rpn ?? 0,
					qp0: conbustion?.qp0 ?? 0,
					pveilleuse: conbustion?.pveilleuse ?? 0,
					becs: ctx.resolve(
						constants.ecs.installation.NAMESPACE,
						constants.ecs.installation.RULES.becs,
						installation,
					),
				});

			case models.ecs.generateur.isChauffeEauThermodynamique(generateur):
			case models.ecs.generateur.isPacDoubleService(generateur):
				return formulas.calcule_rendements_systeme_thermodynamique({
					rd,
					cop:
						ctx.resolve(
							constants.ecs.generateur.NAMESPACE,
							constants.ecs.generateur.RULES.cop,
							generateur,
						) ?? 0,
				});

			default:
				return formulas.calcule_rendements_systeme_electrique({
					...input(ctx, item),
					rd,
					qgw: ctx.resolve(
						constants.ecs.generateur.NAMESPACE,
						constants.ecs.generateur.RULES.qgw,
						generateur,
					),
					becs: ctx.resolve(
						constants.ecs.installation.NAMESPACE,
						constants.ecs.installation.RULES.becs,
						installation,
					),
				});
		}
	});
}

export function input(ctx: Context, item: Systeme): SystemeInput {
	return ctx.once(NAMESPACE, "input", item, () =>
		create_input({ systeme: item, diagnostic: ctx.diagnostic }),
	);
}

function _installation(
	ctx: Context,
	item: Systeme,
): models.ecs.installation.Installation {
	return ctx.once(NAMESPACE, "installation", item, () =>
		models.ecs.findInstallationBySysteme(item.id, ctx.diagnostic.ecs),
	);
}

function _generateur(
	ctx: Context,
	item: Systeme,
): models.ecs.generateur.Generateur {
	return ctx.once(NAMESPACE, "generateur", item, () =>
		models.ecs.findGenerateur(item.generateur_id, ctx.diagnostic.ecs),
	);
}
