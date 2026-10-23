import type { Context, Rule } from "../core.js";
import { _consommation, common, production } from "./common.js";

function consommations(ctx: Context): Array<common.Consommation> {
	return [
		_consommation(ctx, {
			usage: common.Usage.enum.eclairage,
			usage_enr: production.Usage.enum.eclairage,
			energie: common.Energie.enum.electricite,
			cef: ctx.get("eclairage . cecl"),
		}),
	];
}

function cecl(ctx: Context): number {
	const nhecl = ctx.get("eclairage . nhecl");
	const sh = ctx.get("batiment . surface reference");
	return (0.9 * 1.4 * nhecl * sh) / 1000;
}

function nhecl(ctx: Context): number {
	switch (ctx.get("climat . zone climatique")) {
		case common.ZoneClimatique.enum.H1a:
			return 1500;
		case common.ZoneClimatique.enum.H1b:
			return 1445;
		case common.ZoneClimatique.enum.H1c:
			return 1476;
		case common.ZoneClimatique.enum.H2a:
			return 1500;
		case common.ZoneClimatique.enum.H2b:
			return 1531;
		case common.ZoneClimatique.enum.H2c:
			return 1566;
		case common.ZoneClimatique.enum.H2d:
			return 1566;
		case common.ZoneClimatique.enum.H3:
			return 1506;
	}
}

export default {
	"eclairage . consommations": consommations,
	"eclairage . cecl": cecl,
	"eclairage . nhecl": nhecl,
} satisfies Record<string, Rule<any, any>>;
