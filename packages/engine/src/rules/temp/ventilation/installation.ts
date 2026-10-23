import { batiment, ventilation } from "@open-dpe-logement/schemas";
import { type Context, NonApplicable, isApplicable } from "../../core.js";
import { trouve } from "../../utils.js";

type Props = { context: Context; scope: ventilation.installation.Installation };

function caux(props: Props): number {
	const { context, scope } = props;
	const rdim = context.get("ventilation . installation . rdim", scope);
	const pvent_moy = context.get(
		"ventilation . installation . pvent moy",
		scope,
	);
	const rut = context.get("ventilation . installation . rut", scope);
	return 8760 * (pvent_moy / 1000) * rut * rdim;
}

function hvent(props: Props): number {
	const { context, scope } = props;

	const surface = scope.surface;
	const rdim = context.get("ventilation . installation . rdim", scope);
	const qvarep_conv = context.get(
		"ventilation . installation . qvarep conv",
		scope,
	);

	return surface * qvarep_conv * rdim;
}

function rut(props: Props): number {
	const { scope } = props;

	if (ventilation.installation.isVentilationNaturelle(scope)) return 0;

	if (ventilation.installation.isTypeVentilationHybride(scope.type))
		return scope.installation_collective ? 0.167 : 0.083;

	return 1;
}

function pvent_moy(props: Props): number {
	const { context, scope } = props;

	if (ventilation.installation.isVentilationNaturelle(scope)) return 0;

	const pvent = context.get("ventilation . installation . pvent", scope);
	if (isApplicable(pvent)) {
		const qvarep_conv = context.get(
			"ventilation . installation . qvarep conv",
			scope,
		);
		const surface = scope.surface;
		return pvent * qvarep_conv * surface;
	}

	const { pvent_moy } = trouve(context.tables["ventilation . pvent moy"], {
		type_ventilation: scope.type,
		annee_installation: context.get(
			"ventilation . installation . annee installation",
			scope,
		),
	});
	return pvent_moy;
}

function pvent(props: Props): number | NonApplicable {
	const { context, scope } = props;

	if (context.situation.batiment.type !== batiment.TypeBatiment.enum.immeuble)
		return NonApplicable;

	const { pvent } = trouve(props.context.tables["ventilation . pvent"], {
		type_ventilation: scope.type,
		annee_installation: context.get(
			"ventilation . installation . annee installation",
			scope,
		),
	});
	return pvent;
}

function debits(props: Props): {
	qvarep_conv: number;
	qvasouf_conv: number;
	smea_conv: number;
} {
	const { context, scope } = props;
	return trouve(context.tables["ventilation . debits"], {
		type_ventilation: scope.type,
		installation_collective: scope.installation_collective,
		annee_installation: context.get(
			"ventilation . installation . annee installation",
			scope,
		),
		presence_echangeur_thermique: context.get(
			"ventilation . installation . presence echangeur thermique",
			scope,
		),
	});
}

function smea_conv(props: Props): number {
	const { context, scope } = props;
	const { smea_conv } = context.get(
		"ventilation . installation . debits",
		scope,
	);
	return smea_conv;
}

function qvarep_conv(props: Props): number {
	const { context, scope } = props;
	const { qvarep_conv } = context.get(
		"ventilation . installation . debits",
		scope,
	);
	return qvarep_conv;
}

function qvasouf_conv(props: Props): number {
	const { context, scope } = props;
	const { qvasouf_conv } = context.get(
		"ventilation . installation . debits",
		scope,
	);
	return qvasouf_conv;
}

function rdim(props: Props): number {
	const surface = props.context.get("ventilation . surface");
	return props.scope.surface / surface;
}

function annee_installation(props: Props): number | NonApplicable {
	if (ventilation.installation.isVentilationMecanique(props.scope))
		return NonApplicable;

	return (
		props.scope.annee_installation ??
		props.context.situation.batiment.annee_construction
	);
}

function presence_echangeur_thermique(props: Props): boolean | NonApplicable {
	if (ventilation.installation.isVentilationMecanique(props.scope))
		return NonApplicable;
	return props.scope.presence_echangeur_thermique ?? false;
}

export default {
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
	"ventilation . installation . annee installation": annee_installation,
	"ventilation . installation . presence echangeur thermique":
		presence_echangeur_thermique,
};
