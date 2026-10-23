import { type Context } from "../../core.js";
import { ecs } from "../common.js";
import type { GenerateurCombustion } from "./ecs.generateur.types.js";
import { evalue, valeurForfaitaire } from "../../mecanisms/index.js";

type Scope = GenerateurCombustion;

function cper(ctx: Context, scope: Scope): number {
	return ctx.get("ecs . generateur . ventouse", scope) ? 0.75 : 0.5;
}

function combustion(
	ctx: Context,
	scope: Scope,
): {
	rpn: number;
	qp0: number;
	pveilleuse: number;
} {
	const pn = ctx.get("ecs . generateur . pn", scope);
	const { rpn, qp0, pveilleuse, pn_max } = valeurForfaitaire({
		ctx: ctx,
		table: "ecs . combustion",
		criteres: {
			pn,
			type: ctx.get("ecs . generateur . type", scope),
			energie:
				ctx.get("ecs . generateur . bienergie", scope) ??
				ctx.get("ecs . generateur . energie", scope),
			mode_combustion: ctx.get("ecs . generateur . mode combustion", scope),
			annee_installation: ctx.get(
				"ecs . generateur . annee installation",
				scope,
			),
		},
	});

	const ventouse = ctx.get("ecs . generateur . ventouse", scope);
	const E = ventouse ? 1.75 : 2.5;
	const F = ventouse ? -0.55 : -0.8;
	const Pn = pn_max ? Math.min(pn_max, pn) : pn;
	const logPn = Math.log10(Pn);
	const data = { E, F, Pn, logPn };

	return {
		rpn: evalue(String(rpn), data),
		qp0: evalue(String(qp0), data),
		pveilleuse: pveilleuse,
	};
}

function rpn(ctx: Context, scope: Scope): number {
	const { rpn } = ctx.get("ecs . generateur . combustion", scope);
	return ctx.get("ecs . generateur . rpn saisi", scope) || rpn;
}

function qp0(ctx: Context, scope: Scope): number {
	const { qp0 } = ctx.get("ecs . generateur . combustion", scope);
	const qp0_saisi = ctx.get("ecs . generateur . qp0 saisi", scope);
	return qp0_saisi ? qp0_saisi / 1000 : qp0;
}

function pveilleuse(ctx: Context, scope: Scope): number {
	const { pveilleuse } = ctx.get("ecs . generateur . combustion", scope);
	return ctx.get("ecs . generateur . pveilleuse saisi", scope) || pveilleuse;
}

function rpn_saisi(ctx: Context, scope: Scope): number | null {
	return scope.signaletique.rpn;
}

function qp0_saisi(ctx: Context, scope: Scope): number | null {
	return scope.signaletique.qp0;
}

function pveilleuse_saisi(ctx: Context, scope: Scope): number | null {
	return scope.signaletique.pveilleuse;
}

function mode_combustion(
	ctx: Context,
	scope: Scope,
): ecs.generateur.ModeCombustion {
	return (
		scope.signaletique.mode_combustion ??
		ecs.generateur.ModeCombustion.enum.standard
	);
}

function ventouse(ctx: Context, scope: Scope): boolean {
	return scope.signaletique.ventouse ?? false;
}

export default {
	"ecs . generateur . cper": cper,
	"ecs . generateur . combustion": combustion,
	"ecs . generateur . rpn": rpn,
	"ecs . generateur . qp0": qp0,
	"ecs . generateur . pveilleuse": pveilleuse,
	"ecs . generateur . rpn saisi": rpn_saisi,
	"ecs . generateur . qp0 saisi": qp0_saisi,
	"ecs . generateur . pveilleuse saisi": pveilleuse_saisi,
	"ecs . generateur . mode combustion": mode_combustion,
	"ecs . generateur . ventouse": ventouse,
};
