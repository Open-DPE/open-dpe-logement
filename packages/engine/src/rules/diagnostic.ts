import type { Context, Rule } from "../core.js";
import { common, diagnostic } from "./common.js";
import { somme, valeurForfaitaire } from "../mecanisms/index.js";

function cef(ctx: Context): number {
	const sh = ctx.get("batiment . surface reference");
	const cef = somme(...ctx.get("diagnostic . consommations").map((c) => c.cef));
	return cef / sh;
}

function cep(ctx: Context): number {
	const sh = ctx.get("batiment . surface reference");
	const cep = somme(...ctx.get("diagnostic . consommations").map((c) => c.cep));
	return cep / sh;
}

function eges(ctx: Context): number {
	const sh = ctx.get("batiment . surface reference");
	const eges = somme(
		...ctx.get("diagnostic . consommations").map((c) => c.eges),
	);
	return eges / sh;
}

function etiquette_energie(ctx: Context): diagnostic.Etiquette {
	return valeurForfaitaire({
		ctx: ctx,
		table: "etiquette energie",
		valeur: "etiquette_energie",
		criteres: {
			zone_climatique: ctx.get("climat . zone climatique"),
			altitude: ctx.get("batiment . altitude"),
			cep: ctx.get("diagnostic . cep"),
			eges: ctx.get("diagnostic . eges"),
		},
	});
}

function etiquette_climat(ctx: Context): diagnostic.Etiquette {
	return valeurForfaitaire({
		ctx: ctx,
		table: "etiquette climat",
		valeur: "etiquette_climat",
		criteres: {
			zone_climatique: ctx.get("climat . zone climatique"),
			altitude: ctx.get("batiment . altitude"),
			eges: ctx.get("diagnostic . eges"),
		},
	});
}

function consommations(ctx: Context): Array<common.Consommation> {
	return [
		...ctx.get("chauffage . consommations"),
		...ctx.get("ecs . consommations"),
		...ctx.get("refroidissement . consommations"),
		...ctx.get("eclairage . consommations"),
		...ctx.get("ventilation . consommations"),
	];
}

export default {
	"diagnostic . cef": cef,
	"diagnostic . cep": cep,
	"diagnostic . eges": eges,
	"diagnostic . etiquette energie": etiquette_energie,
	"diagnostic . etiquette climat": etiquette_climat,
	"diagnostic . consommations": consommations,
	// "diagnostic . type": type,
} satisfies Record<string, Rule<any, any>>;
