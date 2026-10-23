import { type Context } from "../../core.js";
import { common, refroidissement } from "../common.js";

type Scope = refroidissement.generateur.Generateur;

function consommations(ctx: Context, scope: Scope): Array<common.Consommation> {
	return [
		...ctx
			.get("refroidissement . generateur . systemes", scope)
			.flatMap((i) => ctx.get("refroidissement . systeme . consommations", i)),
	];
}

function eer(ctx: Context, scope: Scope): number {
	const seer_saisi = ctx.get(
		"refroidissement . generateur . seer saisi",
		scope,
	);

	if (seer_saisi) return seer_saisi;

	const annee_installation = ctx.get(
		"refroidissement . generateur . annee installation",
		scope,
	);

	switch (ctx.get("climat . zone climatique")) {
		case common.ZoneClimatique.enum.H1a:
		case common.ZoneClimatique.enum.H1b:
		case common.ZoneClimatique.enum.H1c:
		case common.ZoneClimatique.enum.H2a:
		case common.ZoneClimatique.enum.H2b:
		case common.ZoneClimatique.enum.H2c:
		case common.ZoneClimatique.enum.H2d: {
			if (annee_installation < 2008) return 3.6;
			else if (annee_installation <= 2014) return 6.5 * 0.95;
			else return 6.7 * 0.95;
		}
		case common.ZoneClimatique.enum.H3: {
			if (annee_installation < 2008) return 3.25;
			else if (annee_installation <= 2014) return 5.7 * 0.95;
			else return 7.5 * 0.95;
		}
	}
}

function annee_installation(ctx: Context, scope: Scope): number {
	return scope.annee_installation ?? ctx.get("batiment . annee construction");
}

function seer_saisi(ctx: Context, scope: Scope): number | null {
	return scope.seer;
}

function type(
	ctx: Context,
	scope: Scope,
): refroidissement.generateur.TypeGenerateur {
	return scope.type;
}

function energie(
	ctx: Context,
	scope: Scope,
): refroidissement.generateur.EnergieRefroidissement {
	return scope.energie;
}

function reseau_froid(ctx: Context, scope: Scope): string | null {
	return scope.reseau_froid_id;
}

function systemes(
	ctx: Context,
	scope: Scope,
): Array<{
	generateur: refroidissement.generateur.Generateur;
	installation: refroidissement.installation.Installation;
}> {
	return ctx.situation.refroidissement.installations
		.flatMap((installation) =>
			ctx.get("refroidissement . installation . systemes", installation),
		)
		.filter((systeme) => systeme.generateur.id === scope.id);
}

export default {
	"refroidissement . generateur . consommations": consommations,
	"refroidissement . generateur . eer": eer,
	"refroidissement . generateur . annee installation": annee_installation,
	"refroidissement . generateur . seer saisi": seer_saisi,
	"refroidissement . generateur . type": type,
	"refroidissement . generateur . energie": energie,
	"refroidissement . generateur . reseau froid": reseau_froid,
	"refroidissement . generateur . systemes": systemes,
};
