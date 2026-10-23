import { common, refroidissement } from "@open-dpe-logement/schemas";
import { type Context } from "../../core.js";

type Props = {
	context: Context;
	scope: {
		generateur: refroidissement.generateur.Generateur;
		installation: refroidissement.installation.Installation;
	};
};

function cfr(props: Props): number {
	const { context, scope } = props;
	const bfr = common.reduceParMois(
		context.get("refroidissement . installation . bfr", scope.installation),
	);
	const eer = context.get(
		"refroidissement . generateur . eer",
		scope.generateur,
	);
	const rdim = context.get("refroidissement . systeme . rdim", scope);
	return bfr * eer * rdim;
}

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/38
 */
function caux(props: Props): number {
	return 0;
}

function rdim(props: Props): number {
	const { scope } = props;
	const n = scope.installation.generateurs.length;
	return n ? 1 / n : 0;
}

export default {
	"refroidissement . systeme . cfr": cfr,
	"refroidissement . systeme . caux": caux,
	"refroidissement . systeme . rdim": rdim,
};
