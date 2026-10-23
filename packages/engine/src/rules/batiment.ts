import type { Context, Rule } from "../core.js";
import { NonApplicable, batiment } from "./common.js";
import { estApplicable } from "../mecanisms/index.js";

function ratio_proratisation(ctx: Context): number {
	const sh_batiment = ctx.get("batiment . surface");
	const sh_logement = ctx.get("batiment . logement . surface");
	return estApplicable(sh_logement) ? sh_logement / sh_batiment : 1;
}

function surface_reference(ctx: Context): number {
	const sh_batiment = ctx.get("batiment . surface");
	const sh_logement = ctx.get("batiment . logement . surface");
	return estApplicable(sh_logement) ? sh_logement : sh_batiment;
}

function surface_moyenne(ctx: Context): number {
	const sh = ctx.get("batiment . surface reference");
	const logements = ctx.get("batiment . logements");
	return sh / logements;
}

function hauteur_sous_plafond_reference(ctx: Context): number {
	const hsp_batiment = ctx.get("batiment . hauteur sous plafond");
	const hsp_logement = ctx.get("batiment . logement . hauteur sous plafond");
	return estApplicable(hsp_logement) ? hsp_logement : hsp_batiment;
}

function code_departement(ctx: Context): string {
	return ctx.situation.batiment.adresse.code_insee.slice(0, 2);
}

function type(ctx: Context): batiment.TypeBatiment {
	return ctx.situation.batiment.type;
}

function surface(ctx: Context): number {
	return ctx.situation.batiment.surface_habitable;
}

function hauteur_sous_plafond(ctx: Context): number {
	return ctx.situation.batiment.hauteur_sous_plafond;
}

function annee_construction(ctx: Context): number {
	return ctx.situation.batiment.annee_construction;
}

function materiaux_anciens(ctx: Context): boolean {
	return ctx.situation.batiment.materiaux_anciens;
}

function logements(ctx: Context): number {
	return ctx.situation.batiment.logements;
}

function logement(ctx: Context): boolean {
	return null !== ctx.situation.logement;
}

function surface_logement(ctx: Context): number | NonApplicable {
	return ctx.situation.logement
		? ctx.situation.logement.surface_habitable
		: NonApplicable;
}

function hauteur_sous_plafond_logement(ctx: Context): number | NonApplicable {
	return ctx.situation.logement
		? ctx.situation.logement.hauteur_sous_plafond
		: NonApplicable;
}

function altitude(ctx: Context): number {
	return ctx.situation.batiment.altitude;
}

export default {
	"batiment . ratio proratisation": ratio_proratisation,
	"batiment . surface reference": surface_reference,
	"batiment . surface moyenne": surface_moyenne,
	"batiment . hauteur sous plafond reference": hauteur_sous_plafond_reference,
	"batiment . surface": surface,
	"batiment . hauteur sous plafond": hauteur_sous_plafond,
	"batiment . code departement": code_departement,
	"batiment . type": type,
	"batiment . annee construction": annee_construction,
	"batiment . materiaux anciens": materiaux_anciens,
	"batiment . logements": logements,
	"batiment . logement": logement,
	"batiment . logement . surface": surface_logement,
	"batiment . logement . hauteur sous plafond": hauteur_sous_plafond_logement,
	"batiment . altitude": altitude,
} satisfies Record<string, Rule<any, any>>;
