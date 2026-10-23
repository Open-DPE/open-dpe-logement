import { type Context } from "../../core.js";
import { chauffage } from "../common.js";

type Scope = chauffage.emetteur.Emetteur;

function delta_pem(ctx: Context, scope: Scope): number {
	switch (ctx.get("chauffage . emetteur . type", scope)) {
		case chauffage.emetteur.Type.enum.radiateur_bitube:
		case chauffage.emetteur.Type.enum.radiateur:
			return 10;
		case chauffage.emetteur.Type.enum.plancher_chauffant:
		case chauffage.emetteur.Type.enum.plafond_chauffant:
			return 15;
		case chauffage.emetteur.Type.enum.radiateur_monotube:
			return 30;
		case chauffage.emetteur.Type.enum.autres:
			return 35;
	}
}

function fcot(ctx: Context, scope: Scope): number {
	switch (ctx.get("chauffage . emetteur . type", scope)) {
		case chauffage.emetteur.Type.enum.plancher_chauffant:
			return 0.156;
		default:
			return 0.802;
	}
}

function dtheta_dim(ctx: Context, scope: Scope): number {
	switch (ctx.get("chauffage . emetteur . temperature distribution", scope)) {
		case chauffage.TemperatureDistribution.enum.haute:
			return 15;
		default:
			return 7.5;
	}
}

function type(ctx: Context, scope: Scope): chauffage.emetteur.Type {
	return scope.type;
}

function robinet_thermostatique(ctx: Context, scope: Scope): boolean {
	return scope.robinet_thermostatique;
}

function temperature_distribution(
	ctx: Context,
	scope: Scope,
): chauffage.TemperatureDistribution {
	return (
		scope.temperature_distribution ??
		chauffage.TemperatureDistribution.enum.haute
	);
}

function annee_installation(ctx: Context, scope: Scope): number {
	return scope.annee_installation ?? ctx.situation.batiment.annee_construction;
}

export default {
	"chauffage . emetteur . delta pem": delta_pem,
	"chauffage . emetteur . fcot": fcot,
	"chauffage . emetteur . dtheta dim": dtheta_dim,
	"chauffage . emetteur . type": type,
	"chauffage . emetteur . robinet thermostatique": robinet_thermostatique,
	"chauffage . emetteur . temperature distribution": temperature_distribution,
	"chauffage . emetteur . annee installation": annee_installation,
};
