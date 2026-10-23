import type { Context, Rule } from "../../core.js";
import { common, ventilation } from "../common.js";
import { somme } from "../../mecanisms/index.js";
import installation from "./ventilation.installation.js";

function consommations(ctx: Context): Array<common.Consommation> {
	return [
		...ctx
			.get("ventilation . installations")
			.flatMap((i) => ctx.get("ventilation . installation . consommations", i)),
	];
}

function caux(ctx: Context): number {
	return somme(
		...ctx
			.get("ventilation . installations")
			.map((i) => ctx.get("ventilation . installation . caux", i)),
	);
}

function hvent(ctx: Context): number {
	return somme(
		...ctx
			.get("ventilation . installations")
			.map((i) => ctx.get("ventilation . installation . hvent", i)),
	);
}

function smea_conv(ctx: Context): number {
	return somme(
		...ctx
			.get("ventilation . installations")
			.map(
				(i) =>
					ctx.get("ventilation . installation . smea conv", i) *
					ctx.get("ventilation . installation . rdim", i),
			),
	);
}

function qvarep_conv(ctx: Context): number {
	return somme(
		...ctx
			.get("ventilation . installations")
			.map(
				(i) =>
					ctx.get("ventilation . installation . qvarep conv", i) *
					ctx.get("ventilation . installation . rdim", i),
			),
	);
}

function qvasouf_conv(ctx: Context): number {
	return somme(
		...ctx
			.get("ventilation . installations")
			.map(
				(i) =>
					ctx.get("ventilation . installation . qvasouf conv", i) *
					ctx.get("ventilation . installation . rdim", i),
			),
	);
}

function surface(ctx: Context): number {
	return somme(
		...ctx
			.get("ventilation . installations")
			.map((i) => ctx.get("ventilation . installation . surface", i)),
	);
}

function installations(
	ctx: Context,
): Array<ventilation.installation.Installation> {
	return ctx.situation.ventilation.installations;
}

export default {
	"ventilation . consommations": consommations,
	"ventilation . caux": caux,
	"ventilation . hvent": hvent,
	"ventilation . smea conv": smea_conv,
	"ventilation . qvarep conv": qvarep_conv,
	"ventilation . qvasouf conv": qvasouf_conv,
	"ventilation . surface": surface,
	"ventilation . installations": installations,
	...installation,
} satisfies Record<string, Rule<any, any>>;
