import { refroidissement } from "@open-dpe-logement/schemas";
import { type Context } from "../../core.js";
import { trouve } from "../../utils.js";

type Props = { context: Context; scope: refroidissement.generateur.Generateur };

function eer(props: Props): number {
	const { context, scope } = props;
	if (scope.seer) return scope.seer * 0.95;
	const { eer } = trouve(context.tables["refroidissement . eer"], {
		zone_climatique: context.get("climat . zone climatique"),
		annee_installation: context.get(
			"refroidissement . generateur . annee installation",
			scope,
		),
	});
	return eer;
}

function annee_installation(props: Props): number {
	const { context, scope } = props;
	return (
		scope.annee_installation ?? context.situation.batiment.annee_construction
	);
}

export default {
	"refroidissement . generateur . eer": eer,
	"refroidissement . generateur . annee installation": annee_installation,
};
