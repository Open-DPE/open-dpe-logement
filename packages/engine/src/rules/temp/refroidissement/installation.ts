import { common, refroidissement } from "@open-dpe-logement/schemas";
import { type Context } from "../../core.js";

type Props = {
	context: Context;
	scope: refroidissement.installation.Installation;
};

function bfr(props: Props): ParMois<number> {
	const { context, scope } = props;
	const bfr = context.get("refroidissement . bfr");
	const rdim = context.get("refroidissement . installation . rdim", scope);
	return common.createParMois((mois) => bfr[mois] * rdim);
}

function caux(props: Props): number {
	const { context, scope } = props;
	return context
		.get("refroidissement . installation . systemes", scope)
		.reduce(
			(s, i) => s + context.get("refroidissement . systeme . caux", i),
			0,
		);
}

function rdim(props: Props): number {
	const { context, scope } = props;
	const surface_thermique = context.get("refroidissement . surface thermique");
	return surface_thermique ? scope.surface / surface_thermique : 0;
}

function systemes(props: Props): Array<{
	installation: refroidissement.installation.Installation;
	generateur: refroidissement.generateur.Generateur;
}> {
	const { context, scope } = props;
	return scope.generateurs.flatMap((g) => ({
		installation: scope,
		generateur: refroidissement.findGenerateur(
			g,
			context.situation.refroidissement,
		),
	}));
}

export default {
	"refroidissement . installation . bfr": bfr,
	"refroidissement . installation . caux": caux,
	"refroidissement . installation . rdim": rdim,
	"refroidissement . installation . systemes": systemes,
};
