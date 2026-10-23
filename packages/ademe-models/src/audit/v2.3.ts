import * as z from "zod";
import * as common from "../common/types.audit.js";
import * as enums from "../common/enums.js";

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
	Inertie,
	Ventilation,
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
	LogementVisite,
} from "../common/types.js";

/**
 * Audit énergétique v2.3 - TypeScript definitions
 * Source : audit_v2.3.xsd
 *
 * {@linkcode Administratif}
 * {@linkcode Mur}
 * {@linkcode PlancherBas}
 * {@linkcode PlancherHaut}
 * {@linkcode Enveloppe}
 * {@linkcode Climatisation}
 * {@linkcode Logement}
 * {@linkcode Audit}
 */

export const Administratif = common.Administratif.extend({
	enum_version_dpe_id: enums.VersionDpeEnum.exclude([
		enums.VersionDpeEnum.enum["2.6"],
	])
		.nullable()
		.optional(),
	enum_version_audit_id: enums.VersionAuditEnum.exclude([
		enums.VersionAuditEnum.enum["2.5"],
	]),
});

export type Administratif = z.infer<typeof Administratif>;

export const Mur = common.Mur.extend({
	donnee_entree: common.Mur.shape.donnee_entree.extend({
		paroi_lourde: z.boolean().nullable().optional(),
	}),
});

export type Mur = z.infer<typeof Mur>;

export const PlancherBas = common.PlancherBas.extend({
	donnee_entree: common.PlancherBas.shape.donnee_entree.extend({
		paroi_lourde: z.boolean().nullable().optional(),
	}),
});

export type PlancherBas = z.infer<typeof PlancherBas>;

export const PlancherHaut = common.PlancherHaut.extend({
	donnee_entree: common.PlancherHaut.shape.donnee_entree.extend({
		paroi_lourde: z.boolean().nullable().optional(),
	}),
});

export type PlancherHaut = z.infer<typeof PlancherHaut>;

export const Enveloppe = common.Enveloppe.extend({
	mur_collection: z.array(Mur),
	plancher_bas_collection: z.array(PlancherBas),
	plancher_haut_collection: z.array(PlancherHaut),
});

export type Enveloppe = z.infer<typeof Enveloppe>;

export const Climatisation = common.Climatisation.extend({
	donnee_intermediaire: common.Climatisation.shape.donnee_intermediaire.extend({
		besoin_fr: z.number().gt(0),
		conso_fr: z.number().gt(0),
		conso_fr_depensier: z.number().gt(0),
	}),
});

export type Climatisation = z.infer<typeof Climatisation>;

export const Logement = common.Logement.extend({
	enveloppe: Enveloppe,
	climatisation_collection: z.array(Climatisation),
});

export type Logement = z.infer<typeof Logement>;

export const AuditBase = common.AuditBase.extend({
	administratif: Administratif,
	logement_collection: z.array(Logement).min(2),
});

export type AuditBase = z.infer<typeof AuditBase>;

export const AuditLogement = common.AuditLogement.extend({
	administratif: Administratif,
	logement_collection: z.array(Logement).min(2),
});

export type AuditLogement = z.infer<typeof AuditLogement>;

export const AuditImmeuble = common.AuditImmeuble.extend({
	administratif: Administratif,
	logement_collection: z.array(Logement).min(2),
});

export type AuditImmeuble = z.infer<typeof AuditImmeuble>;

export const Audit = z.union([AuditLogement, AuditImmeuble]);

export type Audit = z.infer<typeof Audit>;
