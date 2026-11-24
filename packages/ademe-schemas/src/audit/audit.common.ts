import * as z from "zod";
import * as common from "../common/common.js";

/**
 * Modèle commun DPE-Audit
 * Source : modele_commun_DPE_audit.xsd
 * Usage : Audit
 */

export const Administratif = common.Administratif.omit({
	dpe_a_remplacer: true,
	dpe_immeuble_associe: true,
	enum_version_id: true,
	date_visite_diagnostiqueur: true,
	date_etablissement_dpe: true,
	enum_modele_dpe_id: true,
});

export type Administratif = z.infer<typeof Administratif>;

/**
 * `enum_version_audit_id` ajouté à la racine pour être utilisé comme discriminant.
 */
export const Audit = z
	.object({
		numero_audit: z.string().regex(/^A[2-3][0-9]{2}[0-9A-B][0-9]{7}[A-Z]$/),
		administratif: Administratif,
		logement_collection: z.array(common.Logement).min(1),
		vue_ensemble_logement: common.VueEnsembleLogement,
		expertise_auditeur: common.ExpertiseAuditeur,
		fiche_technique_collection: z.array(common.FicheTechnique),
		justificatif_audit_collection: z.array(common.JustificatifAudit),
		dpe_immeuble: z
			.object({
				logement_visite_collection: z.array(common.LogementVisite),
			})
			.optional()
			.nullable(),
	})
	.extend({
		enum_version_audit_id: Administratif.shape.enum_version_audit_id,
	});

export type Audit = z.infer<typeof Audit>;
