import { type Context } from "../../core.js";
import { estApplicable, valeurForfaitaire } from "../../mecanisms/index.js";

import {
	NonApplicable,
	_consommation,
	batiment,
	common,
	production,
	ventilation,
} from "../common.js";

type Scope = ventilation.installation.Installation;

const enums = {
	type: ventilation.installation.TypeVentilation.enum,
};

function consommations(ctx: Context, scope: Scope): Array<common.Consommation> {
	return [
		_consommation(ctx, {
			usage: common.Usage.enum.auxiliaires,
			usage_enr: production.Usage.enum.auxiliaires_ventilation,
			energie: common.Energie.enum.electricite,
			cef: ctx.get("ventilation . installation . caux", scope),
		}),
	];
}

function caux(ctx: Context, scope: Scope): number {
	const rdim = ctx.get("ventilation . installation . rdim", scope);
	const pvent_moy = ctx.get("ventilation . installation . pvent moy", scope);
	return 8760 * (pvent_moy / 1000) * rdim;
}

function hvent(ctx: Context, scope: Scope): number {
	const surface = ctx.get("ventilation . installation . surface", scope);
	const rdim = ctx.get("ventilation . installation . rdim", scope);
	const qvarep_conv = ctx.get(
		"ventilation . installation . qvarep conv",
		scope,
	);
	return surface * qvarep_conv * rdim;
}

function rut(ctx: Context, scope: Scope): number {
	switch (ctx.get("ventilation . installation . type", scope)) {
		case enums.type.ventilation_ouverture_fenetres:
		case enums.type.ventilation_entrees_air_hautes_basses:
		case enums.type.ventilation_naturelle_conduit_entrees_air_hygroreglables:
		case enums.type.ventilation_naturelle_conduit:
			return 0;

		case enums.type.ventilation_hybride:
		case enums.type.ventilation_hybride_entrees_air_hygroreglables:
			return ctx.get("ventilation . installation . collective", scope)
				? 0.167
				: 0.083;

		default:
			return 1;
	}
}

function pvent_moy(ctx: Context, scope: Scope): number {
	const rut = ctx.get("ventilation . installation . rut", scope);
	const pvent = ctx.get("ventilation . installation . pvent", scope);
	if (estApplicable(pvent)) {
		const surface = ctx.get("ventilation . installation . surface", scope);
		const qvarep_conv = ctx.get(
			"ventilation . installation . qvarep conv",
			scope,
		);
		return pvent * qvarep_conv * surface * rut;
	}

	return (
		valeurForfaitaire({
			ctx: ctx,
			table: "ventilation . pvent moy",
			valeur: "pvent_moy",
			criteres: {
				type: ctx.get("ventilation . installation . type", scope),
				annee_installation: ctx.get(
					"ventilation . installation . annee installation",
					scope,
				),
			},
		}) * rut
	);
}

function pvent(ctx: Context, scope: Scope): number | NonApplicable {
	if (ctx.get("batiment . type") !== batiment.TypeBatiment.enum.immeuble)
		return NonApplicable;

	return valeurForfaitaire({
		ctx: ctx,
		table: "ventilation . pvent",
		valeur: "pvent",
		criteres: {
			type: ctx.get("ventilation . installation . type", scope),
			annee_installation: ctx.get(
				"ventilation . installation . annee installation",
				scope,
			),
		},
	});
}

function debits(
	ctx: Context,
	scope: Scope,
): {
	qvarep_conv: number;
	qvasouf_conv: number;
	smea_conv: number;
} {
	return valeurForfaitaire({
		ctx: ctx,
		table: "ventilation . debits",
		criteres: {
			type: ctx.get("ventilation . installation . type", scope),
			installation_collective: ctx.get(
				"ventilation . installation . collective",
				scope,
			),
			annee_installation: ctx.get(
				"ventilation . installation . annee installation",
				scope,
			),
			echangeur_thermique: ctx.get(
				"ventilation . installation . echangeur thermique",
				scope,
			),
		},
	});
}

function smea_conv(ctx: Context, scope: Scope): number {
	return ctx.get("ventilation . installation . debits", scope)["smea_conv"];
}

function qvarep_conv(ctx: Context, scope: Scope): number {
	return ctx.get("ventilation . installation . debits", scope)["qvarep_conv"];
}

function qvasouf_conv(ctx: Context, scope: Scope): number {
	return ctx.get("ventilation . installation . debits", scope)["qvasouf_conv"];
}

function rdim(ctx: Context, scope: Scope): number {
	const surface = ctx.get("ventilation . installation . surface", scope);
	const surface_totale = ctx.get("ventilation . surface");
	return surface_totale ? surface / surface_totale : 0;
}

function type(
	ctx: Context,
	scope: Scope,
): ventilation.installation.TypeVentilation {
	return scope.type;
}

function surface(ctx: Context, scope: Scope): number {
	return scope.surface;
}

function annee_installation(
	ctx: Context,
	scope: Scope,
): number | NonApplicable {
	return scope.annee_installation ?? ctx.get("batiment . annee construction");
}

function echangeur_thermique(ctx: Context, scope: Scope): boolean {
	return scope.echangeur_thermique ?? false;
}

function collective(ctx: Context, scope: Scope): boolean {
	return scope.installation_collective ?? false;
}

export default {
	"ventilation . installation . consommations": consommations,
	"ventilation . installation . caux": caux,
	"ventilation . installation . hvent": hvent,
	"ventilation . installation . rut": rut,
	"ventilation . installation . pvent": pvent,
	"ventilation . installation . pvent moy": pvent_moy,
	"ventilation . installation . debits": debits,
	"ventilation . installation . smea conv": smea_conv,
	"ventilation . installation . qvarep conv": qvarep_conv,
	"ventilation . installation . qvasouf conv": qvasouf_conv,
	"ventilation . installation . rdim": rdim,
	"ventilation . installation . type": type,
	"ventilation . installation . surface": surface,
	"ventilation . installation . annee installation": annee_installation,
	"ventilation . installation . echangeur thermique": echangeur_thermique,
	"ventilation . installation . collective": collective,
};
