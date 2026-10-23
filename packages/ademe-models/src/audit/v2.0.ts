import * as z from "zod";
import * as common from "../common/types.audit.js";
import * as enums from "../common/enums.js";

export {
	Meteo,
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
	TravauxResume,
	DescriptifEnveloppe,
	PathologieCaracteristique,
	SousFicheTechnique,
	FicheTechnique,
	JustificatifAudit,
	LogementVisite,
} from "../common/types.js";

/**
 * Audit énergétique v2.0 - TypeScript definitions
 * Source : audit_v2.0.xsd
 *
 * {@linkcode Adresse}
 * {@linkcode Geolocalisation}
 * {@linkcode Administratif}
 * {@linkcode CaracteristiqueGenerale}
 * {@linkcode Mur}
 * {@linkcode PlancherBas}
 * {@linkcode PlancherHaut}
 * {@linkcode Enveloppe}
 * {@linkcode Climatisation}
 * {@linkcode Travaux}
 * {@linkcode TravauxInduits}
 * {@linkcode EtapeTravaux}
 * {@linkcode Logement}
 * {@linkcode DescriptionDuBien}
 * {@linkcode DescriptifEquipements}
 * {@linkcode VueEnsembleLogement}
 * {@linkcode RecommandationScenario}
 * {@linkcode ExpertiseAuditeur}
 * {@linkcode Audit}
 */

/** `ban_id_ban_adresse` : introduit en v2.1. */
export const Adresse = common.Adresse.omit({ ban_id_ban_adresse: true });

export type Adresse = z.infer<typeof Adresse>;

export const Geolocalisation = common.Geolocalisation.omit({
	invar_logement: true,
}).extend({
	adresses: common.Geolocalisation.shape.adresses.extend({
		adresse_bien: Adresse,
		adresse_proprietaire_installation_commune: Adresse.nullable().optional(),
	}),
});

export type Geolocalisation = z.infer<typeof Geolocalisation>;

export const Administratif = common.Administratif.extend({
	geolocalisation: Geolocalisation,
	enum_version_audit_id: enums.VersionAuditEnum.exclude([
		enums.VersionAuditEnum.enum["2.2"],
		enums.VersionAuditEnum.enum["2.3"],
		enums.VersionAuditEnum.enum["2.4"],
		enums.VersionAuditEnum.enum["2.5"],
	]),
	enum_modele_audit_id: enums.ModeleAuditEnum.exclude([
		enums.ModeleAuditEnum.enum["3"],
	]),
	enum_derogation_technique_id: enums.DerogationTechniqueEnum.exclude([
		enums.DerogationTechniqueEnum.enum["3"],
	]),
	enum_derogation_economique_id: enums.DerogationEconomiqueEnum.exclude([
		enums.DerogationEconomiqueEnum.enum["4"],
	]),
});

export type Administratif = z.infer<typeof Administratif>;

/** Scénarios 6 et 7 introduits en v2.3. */
const ScenarioEnum = enums.ScenarioEnum.exclude([
	enums.ScenarioEnum.enum["6"],
	enums.ScenarioEnum.enum["7"],
]);

export const CaracteristiqueGenerale = common.CaracteristiqueGenerale.extend({
	enum_scenario_id: ScenarioEnum,
});

export type CaracteristiqueGenerale = z.infer<typeof CaracteristiqueGenerale>;

// `paroi_lourde` : introduit en v2.3

export const Mur = common.Mur.extend({
	donnee_entree: common.Mur.shape.donnee_entree.omit({ paroi_lourde: true }),
});

export type Mur = z.infer<typeof Mur>;

export const PlancherBas = common.PlancherBas.extend({
	donnee_entree: common.PlancherBas.shape.donnee_entree.omit({
		paroi_lourde: true,
	}),
});

export type PlancherBas = z.infer<typeof PlancherBas>;

export const PlancherHaut = common.PlancherHaut.extend({
	donnee_entree: common.PlancherHaut.shape.donnee_entree.omit({
		paroi_lourde: true,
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

// Coûts : un montant unique obligatoire, sans fourchette min/max (introduite en v2.1)

export const Travaux = common.Travaux.omit({
	cout_min: true,
	cout_max: true,
	// Introduit en v2.1
	caracteristiques_travaux: true,
}).extend({
	cout: z.number().gte(0),
});

export type Travaux = z.infer<typeof Travaux>;

export const TravauxInduits = common.TravauxInduits.omit({
	cout_min: true,
	cout_max: true,
}).extend({
	cout: z.number().gte(0),
});

export type TravauxInduits = z.infer<typeof TravauxInduits>;

export const EtapeTravaux = common.EtapeTravaux.omit({
	cout_min: true,
	cout_max: true,
	cout_cumule_min: true,
	cout_cumule_max: true,
}).extend({
	cout: z.number().gte(0),
	cout_cumule: z.number().gte(0),
	travaux_collection: z.array(Travaux),
	travaux_induits_collection: z.array(TravauxInduits),
});

export type EtapeTravaux = z.infer<typeof EtapeTravaux>;

export const Logement = common.Logement.extend({
	caracteristique_generale: CaracteristiqueGenerale,
	enveloppe: Enveloppe,
	climatisation_collection: z.array(Climatisation),
	etape_travaux: EtapeTravaux.nullable().optional(),
});

export type Logement = z.infer<typeof Logement>;

/** Rubriques 7 et 8 introduites en v2.3. */
export const DescriptionDuBien = common.DescriptionDuBien.extend({
	enum_rubrique_description_id: enums.RubriqueDescriptionEnum.exclude([
		enums.RubriqueDescriptionEnum.enum["7"],
		enums.RubriqueDescriptionEnum.enum["8"],
	]),
});

export type DescriptionDuBien = z.infer<typeof DescriptionDuBien>;

/** `description_etat_systeme` : introduit en v2.1. */
export const DescriptifEquipements = common.DescriptifEquipements.omit({
	description_etat_systeme: true,
});

export type DescriptifEquipements = z.infer<typeof DescriptifEquipements>;

export const VueEnsembleLogement = common.VueEnsembleLogement.extend({
	description_du_bien_collection: z.array(DescriptionDuBien),
	descriptif_equipements_collection: z.array(DescriptifEquipements),
});

export type VueEnsembleLogement = z.infer<typeof VueEnsembleLogement>;

export const RecommandationScenario = common.RecommandationScenario.extend({
	enum_scenario_id: ScenarioEnum,
});

export type RecommandationScenario = z.infer<typeof RecommandationScenario>;

export const ExpertiseAuditeur = common.ExpertiseAuditeur.extend({
	recommandation_auditeur_collection: z.array(RecommandationScenario),
});

export type ExpertiseAuditeur = z.infer<typeof ExpertiseAuditeur>;

export const AuditBase = common.AuditBase.extend({
	administratif: Administratif,
	logement_collection: z.array(Logement).min(4),
	vue_ensemble_logement: VueEnsembleLogement,
	expertise_auditeur: ExpertiseAuditeur,
});

export type AuditBase = z.infer<typeof AuditBase>;

export const AuditLogement = common.AuditLogement.extend({
	administratif: Administratif,
	logement_collection: z.array(Logement).min(4),
	vue_ensemble_logement: VueEnsembleLogement,
	expertise_auditeur: ExpertiseAuditeur,
});

export type AuditLogement = z.infer<typeof AuditLogement>;

export const AuditImmeuble = common.AuditImmeuble.extend({
	administratif: Administratif,
	logement_collection: z.array(Logement).min(4),
	vue_ensemble_logement: VueEnsembleLogement,
	expertise_auditeur: ExpertiseAuditeur,
});

export type AuditImmeuble = z.infer<typeof AuditImmeuble>;

export const Audit = z.union([AuditLogement, AuditImmeuble]);

export type Audit = z.infer<typeof Audit>;
