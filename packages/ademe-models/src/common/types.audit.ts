import * as z from "zod";
import * as common from "../common/types.js";

export {
	Adresse,
	Geolocalisation,
	Meteo,
	CaracteristiqueGenerale,
	PontThermique,
	BaieEts,
	Ets,
	Porte,
	MasqueLointainNonHomogene,
	BaieVitreeDoubleFenetre,
	BaieVitree,
	PlancherHaut,
	PlancherBas,
	Mur,
	Inertie,
	Enveloppe,
	Ventilation,
	Climatisation,
	PanneauxPv,
	ProductionElecEnr,
	GenerateurEcs,
	InstallationEcs,
	EmetteurChauffage,
	GenerateurChauffage,
	InstallationChauffage,
	Deperdition,
	ApportEtBesoin,
	EfConso,
	EpConso,
	EmissionGes,
	Cout,
	ProductionElectricite,
	SortieParEnergie,
	ConfortEte,
	QualiteIsolation,
	Sortie,
	DescriptionTravaux,
	CaracteristiquesTravaux,
	Travaux,
	TravauxInduits,
	TravauxResume,
	EtapeTravaux,
	DescriptionDuBien,
	DescriptifEnveloppe,
	DescriptifEquipements,
	VueEnsembleLogement,
	PathologieCaracteristique,
	RecommandationScenario,
	ExpertiseAuditeur,
	SousFicheTechnique,
	FicheTechnique,
	JustificatifAudit,
	Logement,
	LogementVisite,
} from "./types.js";

/**
 * Modèle commun - TypeScript definitions
 * Source : modele_commun_DPE_audit.xsd
 * Usage : Audit - v2.5
 *
 * {@linkcode Administratif}
 * {@linkcode Audit}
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

export const AuditBase = z.object({
	numero_audit: z.string().regex(/^A[2-3][0-9]{2}[0-9A-B][0-9]{7}[A-Z]$/),
	administratif: Administratif,
	logement_collection: z.array(common.Logement).min(1),
	vue_ensemble_logement: common.VueEnsembleLogement,
	expertise_auditeur: common.ExpertiseAuditeur,
	fiche_technique_collection: z.array(common.FicheTechnique),
	justificatif_audit_collection: z.array(common.JustificatifAudit),
});

export type AuditBase = z.infer<typeof AuditBase>;

export const AuditLogement = AuditBase.extend({
	logement_collection: z.array(common.Logement).min(1),
});

export type AuditLogement = z.infer<typeof AuditLogement>;

export const AuditImmeuble = AuditBase.extend({
	logement_collection: z.array(common.Logement).min(1),
	dpe_immeuble: z.object({
		logement_visite_collection: z.array(common.LogementVisite),
	}),
});

export type AuditImmeuble = z.infer<typeof AuditImmeuble>;

export const Audit = z.union([AuditLogement, AuditImmeuble]);

export type Audit = z.infer<typeof Audit>;
