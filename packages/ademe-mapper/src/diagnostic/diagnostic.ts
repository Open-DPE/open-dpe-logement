import { diagnostic } from "@open-dpe-logement/schemas";
import type { Context } from "../context.js";
import { mapBatiment } from "../batiment/batiment.js";
import { mapChauffage } from "../chauffage/chauffage.js";
import { mapEcs } from "../ecs/ecs.js";
import { mapEnveloppe } from "../enveloppe/enveloppe.js";
import { mapProduction } from "../production/production.js";
import { mapRefroidissement } from "../refroidissement/refroidissement.js";
import { mapVentilation } from "../ventilation/ventilation.js";
import { mapGenerateurChauffage } from "../generateur/generateur.chauffage.js";
import { mapGenerateurEcs } from "../generateur/generateur.ecs.js";
import { mapGenerateurRefroidissement } from "../generateur/generateurs.refroidissement.js";

export const mapDiagnostic = (ctx: Context): diagnostic.DiagnosticSchema => ({
	reference: mapReference(ctx),
	date_visite: mapDateVisite(ctx),
	date_etablissement: mapDateEtablissement(ctx),
	batiment: mapBatiment(ctx),
	logement: mapLogement(ctx),
	generateurs: [
		...ctx
			.installation_chauffage_collection()
			.flatMap((installation) =>
				ctx
					.generateur_chauffage_collection(installation)
					.map((value) =>
						mapGenerateurChauffage({ value, ctx: { ...ctx, installation } }),
					),
			),
		...ctx
			.installation_ecs_collection()
			.flatMap((installation) =>
				ctx
					.generateur_ecs_collection(installation)
					.map((value) =>
						mapGenerateurEcs({ value, ctx: { ...ctx, installation } }),
					),
			),
		...ctx
			.climatisation_collection()
			.map((value) => mapGenerateurRefroidissement({ value, ctx })),
	].filter((value) => value !== null),
	chauffage: mapChauffage(ctx),
	ecs: mapEcs(ctx),
	enveloppe: mapEnveloppe(ctx),
	production: mapProduction(ctx),
	refroidissement: mapRefroidissement(ctx),
	ventilation: mapVentilation(ctx),
});

const mapReference = (ctx: Context): string => {
	switch (ctx.data.type) {
		case "dpe":
			return ctx.data.numero_dpe;
		case "audit":
			return ctx.data.numero_audit;
	}
};

const mapDateVisite = (ctx: Context): string => {
	switch (ctx.data.type) {
		case "dpe":
			return ctx.data.administratif.date_visite_diagnostiqueur;
		case "audit":
			return ctx.data.administratif.date_visite_auditeur;
	}
};

const mapDateEtablissement = (ctx: Context): string => {
	switch (ctx.data.type) {
		case "dpe":
			return ctx.data.administratif.date_etablissement_dpe;
		case "audit":
			return ctx.data.administratif.date_etablissement_audit;
	}
};

const mapLogement = (ctx: Context): diagnostic.LogementSchema | null => {
	const { caracteristique_generale } = ctx.data.logement;
	switch (caracteristique_generale.enum_methode_application_dpe_log_id) {
		case "1":
		case "6":
		case "7":
		case "8":
		case "9":
		case "14":
		case "17":
		case "18":
		case "21":
		case "26":
		case "27":
		case "28":
		case "29":
		case "30":
			return null;
		default:
			return {
				description: "Logement principal",
				surface_habitable:
					caracteristique_generale.surface_habitable_logement ||
					caracteristique_generale.surface_habitable_immeuble ||
					0,
				hauteur_sous_plafond: caracteristique_generale.hsp,
			};
	}
};
