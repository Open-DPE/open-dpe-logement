import { type Context } from "../../core.js";
import { chauffage } from "../common.js";
import { estApplicable, valeurForfaitaire } from "../../mecanisms/index.js";

import {
	type ChaudiereCombustion,
	type PoeleBouilleur,
	type Pac,
	type PacClassique,
	type PacHybride,
	estPacHybride,
} from "./chauffage.generateur.common.js";

import { type Systeme } from "./chauffage.systeme.common.js";

type Scope = Systeme & {
	emetteur: chauffage.emetteur.Emetteur | null;
};

function int(ctx: Context, scope: Scope): number {
	const gv = ctx.get("enveloppe . gv");
	const sh = ctx.get("batiment . surface reference");
	const hsp = ctx.get("batiment . hauteur sous plafond reference");
	const i0 = ctx.get("chauffage . emission . i0", scope);
	const G = gv / (sh * hsp);
	return i0 / (1 + 0.1 * (G - 1));
}

function i0(ctx: Context, scope: Scope): number {
	const table = "chauffage . i0";
	const criteres = {
		type_batiment: ctx.get("batiment . type"),
		type_chauffage: ctx.get("chauffage . systeme . type", scope),
		type_emission: ctx.get("chauffage . emission . type", scope),
		inertie: ctx.get("enveloppe . inertie"),
		installation_collective: ctx.get(
			"chauffage . generateur . collectif",
			scope.generateur,
		),
		comptage_individuel: ctx.get(
			"chauffage . installation . comptage individuel",
			scope.installation,
		),
		regulation_terminale: ctx.get("chauffage . systeme . regulation", scope),
		type_programmation: ctx.get("chauffage . systeme . programmation", scope),
		type_generateur: ctx.get("chauffage . generateur . type", scope.generateur),
	};

	switch (ctx.get("chauffage . generateur . type", scope.generateur)) {
		case chauffage.generateur.Type.enum.convecteur_bi_jonction: {
			const i0_1 = valeurForfaitaire({
				ctx: ctx,
				table,
				valeur: "i0",
				criteres: { ...criteres, installation_collective: true },
			});
			const i0_2 = valeurForfaitaire({
				ctx: ctx,
				table,
				valeur: "i0",
				criteres: { ...criteres, installation_collective: false },
			});
			return i0_1 * 0.6 + i0_2 * 0.4;
		}

		default:
			return valeurForfaitaire({
				ctx: ctx,
				valeur: "i0",
				table,
				criteres,
			});
	}
}

function ich(ctx: Context, scope: Scope): number {
	const ich1 = ctx.get("chauffage . emission . ich 1", scope);
	const ich2 = ctx.get("chauffage . emission . ich 2", scope);
	const fut = ctx.get("chauffage . fut pac hybride");
	return estApplicable(ich2) ? ich1 * fut + ich2 * (1 - fut) : ich1;
}

function ich1(ctx: Context, scope: Scope): number {
	const rd = ctx.get("chauffage . systeme . rd", scope);
	const re = ctx.get("chauffage . emission . re", scope);
	const rr = ctx.get("chauffage . emission . rr", scope);
	const rg = ctx.get("chauffage . systeme . rg . 1", scope);
	return 1 / (rd * re * rg * rr);
}

function ich2(ctx: Context, scope: Scope): number {
	if (!estPacHybride(scope.generateur)) return 0;
	const rg = ctx.get("chauffage . systeme . rg . 2", scope);
	const rd = ctx.get("chauffage . systeme . rd", scope);
	const re = ctx.get("chauffage . emission . re", scope);
	const rr = ctx.get("chauffage . emission . rr", scope);
	return 1 / (rd * re * rg * rr);
}

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/50
 */
function re(ctx: Context, scope: Scope): number {
	switch (ctx.get("chauffage . emission . type", scope)) {
		case chauffage.TypeEmission.enum.radiateur: {
			switch (ctx.get("chauffage . generateur . type", scope.generateur)) {
				case chauffage.generateur.Type.enum.panneau_rayonnant_electrique:
				case chauffage.generateur.Type.enum.radiateur_electrique:
					return ctx.get("chauffage . generateur . label", scope.generateur) ===
						chauffage.generateur.Label.enum.nf_performance
						? 0.97
						: 0.95;
				default:
					return 0.95;
			}
		}
		case chauffage.TypeEmission.enum.air_souffle:
			return 0.95;
		case chauffage.TypeEmission.enum.plancher_chauffant:
			return 1;
		case chauffage.TypeEmission.enum.plafond_chauffant:
			return 0.98;
	}
}

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/50
 */
function rr(ctx: Context, scope: Scope): number {
	const emetteur = scope.emetteur;
	return valeurForfaitaire({
		ctx: ctx,
		table: "chauffage . rr",
		valeur: "rr",
		criteres: {
			type_emission: ctx.get("chauffage . emission . type", scope),
			type_generateur: ctx.get(
				"chauffage . generateur . type",
				scope.generateur,
			),
			label: ctx.get("chauffage . generateur . label", scope.generateur),
			reseau_collectif: ctx.get(
				"chauffage . generateur . collectif",
				scope.generateur,
			),
			regulation_terminale: ctx.get("chauffage . systeme . regulation", scope),
			robinet_thermostatique: emetteur
				? ctx.get("chauffage . emetteur . robinet thermostatique", emetteur)
				: null,
		},
	});
}

function scop(ctx: Context, scope: Scope & { generateur: Pac }): number {
	const { generateur, emetteur } = scope;
	return (
		ctx.get("chauffage . generateur . scop saisi", generateur) ||
		valeurForfaitaire({
			ctx: ctx,
			table: "chauffage . scop",
			valeur: "scop",
			criteres: {
				zone_climatique: ctx.get("climat . zone climatique"),
				type_generateur: ctx.get("chauffage . generateur . type", generateur),
				annee_installation: ctx.get(
					"chauffage . generateur . annee installation",
					generateur,
				),
				type_emetteur: emetteur
					? ctx.get("chauffage . emetteur . type", emetteur)
					: null,
			},
		})
	);
}

function tfonc30(
	ctx: Context,
	scope: Scope & {
		generateur:
			ChaudiereCombustion | PoeleBouilleur | PacClassique | PacHybride;
	},
): number {
	const { generateur, emetteur } = scope;
	const annee_installation_generateur = ctx.get(
		"chauffage . generateur . annee installation",
		generateur,
	);
	return (
		ctx.get("chauffage . generateur . tfonc30 saisi", generateur) ||
		valeurForfaitaire({
			ctx: ctx,
			table: "chauffage . tfonc30",
			valeur: "tfonc30",
			criteres: {
				annee_installation_generateur,
				temperature_distribution: ctx.get(
					"chauffage . emission . temperature distribution",
					scope,
				),
				annee_installation_emetteur: emetteur
					? ctx.get("chauffage . emetteur . annee installation", emetteur)
					: annee_installation_generateur,
			},
		})
	);
}

function tfonc100(
	ctx: Context,
	scope: Scope & {
		generateur:
			ChaudiereCombustion | PoeleBouilleur | PacClassique | PacHybride;
	},
): number {
	const { generateur, emetteur } = scope;

	const tfonc100_saisi = ctx.get(
		"chauffage . generateur . tfonc100 saisi",
		generateur,
	);
	if (tfonc100_saisi) return tfonc100_saisi;

	const annee_installation = emetteur
		? ctx.get("chauffage . emetteur . annee installation", emetteur)
		: ctx.get("chauffage . generateur . annee installation", generateur);

	switch (ctx.get("chauffage . emission . temperature distribution", scope)) {
		case chauffage.TemperatureDistribution.enum.haute:
			return annee_installation < 1981 ? 60 : 35;
		case chauffage.TemperatureDistribution.enum.moyenne: {
			if (annee_installation < 1981) return 80;
			else if (annee_installation <= 2000) return 70;
			else return 60;
		}
		case chauffage.TemperatureDistribution.enum.basse:
			return annee_installation < 1981 ? 80 : 60;
	}
}

function type(ctx: Context, scope: Scope): chauffage.TypeEmission {
	return valeurForfaitaire({
		ctx: ctx,
		table: "chauffage . emission",
		valeur: "type_emission",
		criteres: {
			type_generateur: ctx.get(
				"chauffage . generateur . type",
				scope.generateur,
			),
			type_emetteur: scope.emetteur
				? ctx.get("chauffage . emetteur . type", scope.emetteur)
				: null,
			type_distribution: ctx.get(
				"chauffage . systeme . type distribution",
				scope,
			),
		},
	});
}

function temperature_distribution(
	ctx: Context,
	scope: Scope,
): chauffage.TemperatureDistribution {
	return scope.emetteur
		? ctx.get("chauffage . emetteur . temperature distribution", scope.emetteur)
		: chauffage.TemperatureDistribution.enum.haute;
}

export default {
	"chauffage . emission . int": int,
	"chauffage . emission . i0": i0,
	"chauffage . emission . ich": ich,
	"chauffage . emission . ich 1": ich1,
	"chauffage . emission . ich 2": ich2,
	"chauffage . emission . re": re,
	"chauffage . emission . rr": rr,
	"chauffage . emission . scop": scop,
	"chauffage . emission . tfonc30": tfonc30,
	"chauffage . emission . tfonc100": tfonc100,
	"chauffage . emission . type": type,
	"chauffage . emission . temperature distribution": temperature_distribution,
};
