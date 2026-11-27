import type { Context } from "../context.js";
import { createReference } from "../utils.js";
import { mapBatiment } from "../batiment/batiment.js";
import { mapChauffage } from "../chauffage/chauffage.js";
import { mapEcs } from "../ecs/ecs.js";
import { mapEnveloppe } from "../enveloppe/enveloppe.js";
import { mapProduction } from "../production/production.js";
import { mapRefroidissement } from "../refroidissement/refroidissement.js";
import { mapVentilation } from "../ventilation/ventilation.js";
import { mapGenerateurChauffage } from "../generateur/generateur.chauffage.js";
import { mapGenerateurEcs } from "../generateur/generateur.ecs.js";
import { mapGenerateurRefroidissement } from "../generateur/generateur.refroidissement.js";
import { fusionneGenerateursMixtes } from "../generateur/generateur.mixte.js";

import {
	type DiagnosticDto,
	type LogementDto,
	Methode,
} from "@open-dpe-logement/schemas/diagnostic";

/**
 * Diagnostic Open DPE Logement. Les générateurs mixtes, décrits une fois par
 * usage dans la donnée ADEME, sont fusionnés en dernier
 * (`fusionneGenerateursMixtes`).
 */
export const mapDiagnostic = (ctx: Context): DiagnosticDto =>
	fusionneGenerateursMixtes(ctx, mapUsages(ctx));

const mapUsages = (ctx: Context): DiagnosticDto => ({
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

/**
 * Un Audit regroupe plusieurs logements : le couple scénario / étape identifie
 * le diagnostic au sein de l'Audit.
 */
const mapReference = (ctx: Context): string => {
	switch (ctx.data.type) {
		case "dpe":
			return ctx.data.numero_dpe;
		case "audit": {
			const { enum_scenario_id, enum_etape_id } =
				ctx.data.logement.caracteristique_generale;
			return createReference(
				ctx.data.numero_audit,
				enum_scenario_id,
				enum_etape_id,
			);
		}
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

const mapLogement = (ctx: Context): LogementDto | null => {
	if (ctx.methode !== Methode.appartement) return null;

	const { caracteristique_generale } = ctx.data.logement;
	return {
		description: "Logement principal",
		surface_habitable:
			caracteristique_generale.surface_habitable_logement ||
			caracteristique_generale.surface_habitable_immeuble ||
			0,
		hauteur_sous_plafond: caracteristique_generale.hsp,
	};
};
