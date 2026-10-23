import * as z from "zod";
import * as common from "../common/types.js";
import * as enums from "./enums.js";

export {
	Adresse,
	Geolocalisation,
	Meteo,
	MasqueLointainNonHomogene,
	BaieVitreeDoubleFenetre,
	Inertie,
	PanneauxPv,
	Deperdition,
	ApportEtBesoin,
	EfConso,
	EpConso,
	EmissionGes,
	Cout,
	ProductionElectricite,
	SortieParEnergie,
	ConfortEte,
	DescriptifEnr,
	DescriptifSimplifie,
	SousFicheTechnique,
	FicheTechnique,
	DescriptifGesteEntretien,
	LogementVisite,
} from "./types.js";

/**
 * Modèle commun - TypeScript definitions
 * Source : modele_commun_DPE_audit.xsd
 * Usage : DPE - v2.6
 *
 * {@linkcode Administratif}
 * {@linkcode CaracteristiqueGenerale}
 * {@linkcode PontThermique}
 * {@linkcode BaieEts}
 * {@linkcode Ets}
 * {@linkcode Porte}
 * {@linkcode BaieVitree}
 * {@linkcode PlancherHaut}
 * {@linkcode PlancherBas}
 * {@linkcode Mur}
 * {@linkcode Enveloppe}
 * {@linkcode Ventilation}
 * {@linkcode Climatisation}
 * {@linkcode ProductionElecEnr}
 * {@linkcode GenerateurEcs}
 * {@linkcode InstallationEcs}
 * {@linkcode EmetteurChauffage}
 * {@linkcode GenerateurChauffage}
 * {@linkcode InstallationChauffage}
 * {@linkcode QualiteIsolation}
 * {@linkcode Sortie}
 * {@linkcode Logement}
 * {@linkcode Justificatif}
 * {@linkcode Travaux}
 * {@linkcode PackTravaux}
 * {@linkcode DescriptifTravaux}
 * {@linkcode DPEBase}
 * {@linkcode DPELogement}
 * {@linkcode DPEImmeuble}
 * {@linkcode DPE}
 */

export const Administratif = common.Administratif.omit({
	date_visite_auditeur: true,
	date_etablissement_audit: true,
	date_expiration_audit: true,
	numero_dpe: true,
	audit_a_remplacer: true,
	enum_version_dpe_id: true,
	enum_version_audit_id: true,
	enum_modele_audit_id: true,
	enum_derogation_technique_id: true,
	derogation_technique_detail: true,
	enum_derogation_economique_id: true,
	derogation_economique_detail: true,
	enum_derogation_ventilation_id: true,
	derogation_ventilation_detail: true,
});

export type Administratif = z.infer<typeof Administratif>;

export const CaracteristiqueGenerale = common.CaracteristiqueGenerale.omit({
	enum_scenario_id: true,
	enum_etape_id: true,
	nom_scenario: true,
});

export type CaracteristiqueGenerale = z.infer<typeof CaracteristiqueGenerale>;

// ─── Enveloppe ──────────────────────────────────────────────────────────────
// `enum_etat_composant_id` (état du composant) : usage audit uniquement

export const PontThermique = common.PontThermique.extend({
	donnee_entree: common.PontThermique.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
});

export type PontThermique = z.infer<typeof PontThermique>;

export const BaieEts = common.BaieEts.extend({
	donnee_entree: common.BaieEts.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
});

export type BaieEts = z.infer<typeof BaieEts>;

export const Ets = common.Ets.extend({
	donnee_entree: common.Ets.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
	baie_ets_collection: z.array(BaieEts),
});

export type Ets = z.infer<typeof Ets>;

export const Porte = common.Porte.extend({
	donnee_entree: common.Porte.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
});

export type Porte = z.infer<typeof Porte>;

export const BaieVitree = common.BaieVitree.extend({
	donnee_entree: common.BaieVitree.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
});

export type BaieVitree = z.infer<typeof BaieVitree>;

export const PlancherHaut = common.PlancherHaut.extend({
	donnee_entree: common.PlancherHaut.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
});

export type PlancherHaut = z.infer<typeof PlancherHaut>;

export const PlancherBas = common.PlancherBas.extend({
	donnee_entree: common.PlancherBas.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
});

export type PlancherBas = z.infer<typeof PlancherBas>;

export const Mur = common.Mur.extend({
	donnee_entree: common.Mur.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
});

export type Mur = z.infer<typeof Mur>;

export const Enveloppe = common.Enveloppe.extend({
	mur_collection: z.array(Mur),
	plancher_bas_collection: z.array(PlancherBas),
	plancher_haut_collection: z.array(PlancherHaut),
	baie_vitree_collection: z.array(BaieVitree),
	porte_collection: z.array(Porte),
	ets_collection: z.array(Ets),
	pont_thermique_collection: z.array(PontThermique),
});

export type Enveloppe = z.infer<typeof Enveloppe>;

// ─── Systèmes ───────────────────────────────────────────────────────────────

export const Ventilation = common.Ventilation.extend({
	donnee_entree: common.Ventilation.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
		enum_etat_ventilation_id: true,
	}),
});

export type Ventilation = z.infer<typeof Ventilation>;

export const Climatisation = common.Climatisation.extend({
	donnee_entree: common.Climatisation.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
});

export type Climatisation = z.infer<typeof Climatisation>;

export const ProductionElecEnr = common.ProductionElecEnr.extend({
	donnee_entree: common.ProductionElecEnr.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
});

export type ProductionElecEnr = z.infer<typeof ProductionElecEnr>;

export const GenerateurEcs = common.GenerateurEcs.extend({
	donnee_entree: common.GenerateurEcs.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
});

export type GenerateurEcs = z.infer<typeof GenerateurEcs>;

export const InstallationEcs = common.InstallationEcs.extend({
	donnee_entree: common.InstallationEcs.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
	generateur_ecs_collection: z.array(GenerateurEcs),
});

export type InstallationEcs = z.infer<typeof InstallationEcs>;

export const EmetteurChauffage = common.EmetteurChauffage.extend({
	donnee_entree: common.EmetteurChauffage.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
});

export type EmetteurChauffage = z.infer<typeof EmetteurChauffage>;

export const GenerateurChauffage = common.GenerateurChauffage.extend({
	donnee_entree: common.GenerateurChauffage.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
});

export type GenerateurChauffage = z.infer<typeof GenerateurChauffage>;

export const InstallationChauffage = common.InstallationChauffage.extend({
	donnee_entree: common.InstallationChauffage.shape.donnee_entree.omit({
		enum_etat_composant_id: true,
	}),
	emetteur_chauffage_collection: z.array(EmetteurChauffage),
	generateur_chauffage_collection: z.array(GenerateurChauffage),
});

export type InstallationChauffage = z.infer<typeof InstallationChauffage>;

// ─── Sortie ─────────────────────────────────────────────────────────────────

export const QualiteIsolation = common.QualiteIsolation.omit({
	ubat_base: true,
});

export type QualiteIsolation = z.infer<typeof QualiteIsolation>;

export const Sortie = common.Sortie.extend({
	qualite_isolation: QualiteIsolation,
});

export type Sortie = z.infer<typeof Sortie>;

// ─── Logement ───────────────────────────────────────────────────────────────

export const Logement = common.Logement.omit({
	// Étapes de travaux : usage audit uniquement
	etape_travaux: true,
}).extend({
	caracteristique_generale: CaracteristiqueGenerale,
	enveloppe: Enveloppe,
	ventilation_collection: z.array(Ventilation),
	climatisation_collection: z.array(Climatisation),
	production_elec_enr: ProductionElecEnr.nullable().optional(),
	installation_ecs_collection: z.array(InstallationEcs),
	installation_chauffage_collection: z.array(InstallationChauffage),
	sortie: Sortie,
});

export type Logement = z.infer<typeof Logement>;

export const Travaux = z.object({
	description_travaux: z.string().nullable().optional(),
	enum_lot_travaux_id: enums.LotTravauxEnum,
	avertissement_travaux: z.string().nullable().optional(),
	performance_recommande: z.string().nullable().optional(),
});

export type Travaux = z.infer<typeof Travaux>;

export const PackTravaux = common.PackTravaux.extend({
	travaux_collection: z.array(Travaux),
});

export type PackTravaux = z.infer<typeof PackTravaux>;

/** `descriptif_travaux` DPE : packs de travaux recommandés (≠ étapes de travaux de l'audit). */
export const DescriptifTravaux = common.DescriptifTravaux.extend({
	pack_travaux_collection: z.array(PackTravaux),
});

export type DescriptifTravaux = z.infer<typeof DescriptifTravaux>;

/** Justificatif DPE : `enum_type_justificatif_id` (≠ `JustificatifAudit`). */
export const Justificatif = common.Justificatif.omit({
	enum_type_justificatif_audit_id: true,
}).extend({
	enum_type_justificatif_id: enums.TypeJustificatifEnum,
});

export type Justificatif = z.infer<typeof Justificatif>;

/**
 * @rule Numéro DPE
 */
export const DPEBase = z
	.object({
		administratif: Administratif,
		descriptif_enr_collection: z.array(common.DescriptifEnr),
		descriptif_simplifie_collection: z.array(common.DescriptifSimplifie),
		fiche_technique_collection: z.array(common.FicheTechnique),
		justificatif_collection: z.array(Justificatif),
		descriptif_geste_entretien_collection: z.array(
			common.DescriptifGesteEntretien,
		),
		descriptif_travaux: DescriptifTravaux.nullable().optional(),
	})
	.extend({
		numero_dpe: z.string(),
	});

export type DPEBase = z.infer<typeof DPEBase>;

export const DPELogement = DPEBase.extend({
	logement: Logement,
});

export type DPELogement = z.infer<typeof DPELogement>;

export const DPEImmeuble = DPEBase.extend({
	logement: Logement,
	dpe_immeuble: z.object({
		logement_visite_collection: z.array(common.LogementVisite),
	}),
});

export type DPEImmeuble = z.infer<typeof DPEImmeuble>;

export const DPE = z.union([DPELogement, DPEImmeuble]);

export type DPE = z.infer<typeof DPE>;
