import * as z from "zod";
import * as common from "../common/types.audit.js";

export {
	Adresse,
	Administratif,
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
} from "../common/types.audit.js";

/**
 * Audit énergétique v2.4 - TypeScript definitions
 * Source : audit_v2.4.xsd
 *
 * {@linkcode Climatisation}
 * {@linkcode Logement}
 * {@linkcode Audit}
 */

export const Climatisation = common.Climatisation.extend({
	donnee_intermediaire: common.Climatisation.shape.donnee_intermediaire.extend({
		besoin_fr: z.number().gt(0),
		conso_fr: z.number().gt(0),
		conso_fr_depensier: z.number().gt(0),
	}),
});

export type Climatisation = z.infer<typeof Climatisation>;

export const Logement = common.Logement.extend({
	climatisation_collection: z.array(Climatisation),
});

export type Logement = z.infer<typeof Logement>;

export const AuditBase = common.AuditBase.extend({
	logement_collection: z.array(Logement).min(2),
});

export type AuditBase = z.infer<typeof AuditBase>;

export const AuditLogement = common.AuditLogement.extend({
	logement_collection: z.array(Logement).min(2),
});

export type AuditLogement = z.infer<typeof AuditLogement>;

export const AuditImmeuble = common.AuditImmeuble.extend({
	logement_collection: z.array(Logement).min(2),
});

export type AuditImmeuble = z.infer<typeof AuditImmeuble>;

export const Audit = z.union([AuditLogement, AuditImmeuble]);

export type Audit = z.infer<typeof Audit>;
