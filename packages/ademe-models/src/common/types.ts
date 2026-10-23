import * as z from "zod";
import * as enums from "./enums.js";

/**
 * Modèle commun - TypeScript definitions
 *
 * DPE 2.6
 * audit 2.5
 *
 * Source : modele_commun_DPE_audit.xsd
 *
 * {@linkcode Adresse}
 * {@linkcode Geolocalisation}
 * {@linkcode Administratif}
 * {@linkcode Meteo}
 * {@linkcode CaracteristiqueGenerale}
 * {@linkcode PontThermique}
 * {@linkcode BaieEts}
 * {@linkcode Ets}
 * {@linkcode Porte}
 * {@linkcode MasqueLointainNonHomogene}
 * {@linkcode BaieVitreeDoubleFenetre}
 * {@linkcode BaieVitree}
 * {@linkcode PlancherHaut}
 * {@linkcode PlancherBas}
 * {@linkcode Mur}
 * {@linkcode Inertie}
 * {@linkcode Enveloppe}
 * {@linkcode Ventilation}
 * {@linkcode Climatisation}
 * {@linkcode PanneauxPv}
 * {@linkcode ProductionElecEnr}
 * {@linkcode GenerateurEcs}
 * {@linkcode InstallationEcs}
 * {@linkcode EmetteurChauffage}
 * {@linkcode GenerateurChauffage}
 * {@linkcode InstallationChauffage}
 * {@linkcode Deperdition}
 * {@linkcode ApportEtBesoin}
 * {@linkcode EfConso}
 * {@linkcode EpConso}
 * {@linkcode EmissionGes}
 * {@linkcode Cout}
 * {@linkcode ProductionElectricite}
 * {@linkcode SortieParEnergie}
 * {@linkcode ConfortEte}
 * {@linkcode QualiteIsolation}
 * {@linkcode Sortie}
 * {@linkcode DescriptionTravaux}
 * {@linkcode CaracteristiquesTravaux}
 * {@linkcode Travaux}
 * {@linkcode TravauxInduits}
 * {@linkcode TravauxResume}
 * {@linkcode EtapeTravaux}
 * {@linkcode DescriptionDuBien}
 * {@linkcode DescriptifEnveloppe}
 * {@linkcode DescriptifEquipements}
 * {@linkcode VueEnsembleLogement}
 * {@linkcode PathologieCaracteristique}
 * {@linkcode RecommandationScenario}
 * {@linkcode ExpertiseAuditeur}
 * {@linkcode DescriptifEnr}
 * {@linkcode DescriptifSimplifie}
 * {@linkcode SousFicheTechnique}
 * {@linkcode FicheTechnique}
 * {@linkcode Justificatif}
 * {@linkcode JustificatifAudit}
 * {@linkcode DescriptifGesteEntretien}
 * {@linkcode PackTravaux}
 * {@linkcode DescriptifTravaux}
 * {@linkcode Logement}
 * {@linkcode LogementVisite}
 */

export const Adresse = z.object({
	adresse_brut: z.string(),
	code_postal_brut: z.string(),
	nom_commune_brut: z.string(),
	label_brut: z.string(),
	label_brut_avec_complement: z.string(),
	enum_statut_geocodage_ban_id: enums.StatutGeocodageBanEnum,
	ban_date_appel: z.iso.date(),
	ban_id: z.string().nullable().optional(),
	ban_id_ban_adresse: z.string().nullable().optional(),
	ban_label: z.string().nullable().optional(),
	ban_housenumber: z.string().nullable().optional(),
	ban_street: z.string().nullable().optional(),
	ban_citycode: z.string().nullable().optional(),
	ban_postcode: z.string().nullable().optional(),
	ban_city: z.string().nullable().optional(),
	ban_type: z
		.enum(["housenumber", "street", "municipality", "locality"])
		.nullable()
		.optional(),
	ban_score: z.number().gte(0).lte(1).nullable().optional(),
	ban_x: z.number().gte(0).nullable().optional(),
	ban_y: z.number().gte(0).nullable().optional(),
	compl_nom_residence: z.string().nullable().optional(),
	compl_ref_batiment: z.string().nullable().optional(),
	compl_etage_appartement: z.number().nullable().optional(),
	compl_ref_cage_escalier: z.string().nullable().optional(),
	compl_ref_logement: z.string().nullable().optional(),
});

export type Adresse = z.infer<typeof Adresse>;

export const Geolocalisation = z.object({
	invar_logement: z
		.string()
		.regex(/^[0-9][0-9A-B][0-9]{8}$/)
		.nullable()
		.optional(),
	numero_fiscal_local: z
		.string()
		.regex(/^[0-9][0-9A-B][0-9]{10}$/)
		.nullable()
		.optional(),
	id_batiment_rnb: z.string().nullable().optional(),
	rpls_log_id: z
		.string()
		.regex(/^[0-9]{8}$/)
		.nullable()
		.optional(),
	rpls_org_id: z
		.string()
		.regex(/^[0-9]{5}$/)
		.nullable()
		.optional(),
	idpar: z
		.string()
		.regex(/^[0-9]{1}[A-Z0-9]{1}[0-9]{3}[0-9]{3}[A-Z0-9]{2}[0-9]{4}$/)
		.nullable()
		.optional(),
	immatriculation_copropriete: z
		.string()
		.regex(/^[A-Z][A-Z][0-9]{7}$/)
		.nullable()
		.optional(),
	adresses: z.object({
		adresse_bien: Adresse,
		adresse_proprietaire_installation_commune: Adresse.nullable().optional(),
	}),
});

export type Geolocalisation = z.infer<typeof Geolocalisation>;

export const Administratif = z.object({
	dpe_a_remplacer: z
		.string()
		.regex(/^[2-3][0-9]{2}[0-9A-B][ETN][0-9]{7}[A-Z]$/)
		.nullable()
		.optional(),
	reference_interne_projet: z.string().nullable().optional(),
	motif_remplacement: z.string().nullable().optional(),
	dpe_immeuble_associe: z
		.string()
		.regex(/^[2-3][0-9]{2}[0-9A-B][ETN][0-9]{7}[A-Z]$/)
		.nullable()
		.optional(),
	enum_version_id: enums.VersionDpeEnum,
	date_visite_diagnostiqueur: z.iso.date(),
	date_etablissement_dpe: z.iso.date(),
	enum_modele_dpe_id: enums.ModeleDpeEnum,
	geolocalisation: Geolocalisation,
	date_visite_auditeur: z.iso.date(),
	date_etablissement_audit: z.iso.date(),
	date_expiration_audit: z.iso.date(),
	numero_dpe: z
		.string()
		.regex(/^[2-3][0-9]{2}[0-9A-B][ETN][0-9]{7}[A-Z]$/)
		.nullable()
		.optional(),
	audit_a_remplacer: z
		.string()
		.regex(/^A[2-3][0-9]{2}[0-9A-B][0-9]{7}[A-Z]$/)
		.nullable()
		.optional(),
	enum_version_dpe_id: enums.VersionDpeEnum.nullable().optional(),
	enum_version_audit_id: enums.VersionAuditEnum,
	enum_modele_audit_id: enums.ModeleAuditEnum,
	enum_derogation_technique_id: enums.DerogationTechniqueEnum,
	derogation_technique_detail: z.string().nullable().optional(),
	enum_derogation_economique_id: enums.DerogationEconomiqueEnum,
	derogation_economique_detail: z.string().nullable().optional(),
	enum_derogation_ventilation_id:
		enums.DerogationVentilationEnum.nullable().optional(),
	derogation_ventilation_detail: z.string().nullable().optional(),
	horodatage_historisation: z.string().nullable().optional(),
});

export type Administratif = z.infer<typeof Administratif>;

export const Meteo = z.object({
	enum_zone_climatique_id: enums.ZoneClimatiqueEnum,
	altitude: z.number().nullable().optional(),
	enum_classe_altitude_id: enums.ClasseAltitudeEnum,
	batiment_materiaux_anciens: z.boolean(),
});

export type Meteo = z.infer<typeof Meteo>;

export const CaracteristiqueGenerale = z.object({
	annee_construction: z.number().gte(1200).lte(2100).nullable().optional(),
	enum_periode_construction_id: enums.PeriodeConstructionEnum,
	enum_methode_application_dpe_log_id: enums.MethodeApplicationDpeLogEnum,
	enum_calcul_echantillonnage_id:
		enums.CalculEchantillonnageEnum.nullable().optional(),
	surface_habitable_logement: z.number().gt(0).nullable().optional(),
	nombre_niveau_immeuble: z.number().gt(0).nullable().optional(),
	nombre_niveau_logement: z.number().gt(0).nullable().optional(),
	hsp: z.number().gt(0),
	surface_habitable_immeuble: z.number().gt(0).nullable().optional(),
	surface_tertiaire_immeuble: z.number().gt(0).nullable().optional(),
	nombre_appartement: z.number().gt(0).nullable().optional(),
	appartement_non_visite: z.boolean().nullable().optional(),
	enum_scenario_id: enums.ScenarioEnum,
	enum_etape_id: enums.EtapeEnum,
	nom_scenario: z.string().nullable().optional(),
});

export type CaracteristiqueGenerale = z.infer<typeof CaracteristiqueGenerale>;

export const PontThermique = z.object({
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		reference_1: z.string().nullable().optional(),
		reference_2: z.string().nullable().optional(),
		tv_pont_thermique_id: z.number().gte(1).lte(137).nullable().optional(),
		pourcentage_valeur_pont_thermique: z.number().gte(0.5).lte(1),
		l: z.number().gt(0),
		enum_methode_saisie_pont_thermique_id: enums.MethodeSaisiePontThermiqueEnum,
		enum_type_liaison_id: enums.TypeLiaisonEnum,
		k_saisi: z.number().nullable().optional(),
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
	donnee_intermediaire: z.object({
		k: z.number(),
	}),
});

export type PontThermique = z.infer<typeof PontThermique>;

export const BaieEts = z.object({
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		enum_orientation_id: enums.OrientationEnum,
		enum_inclinaison_vitrage_id: enums.InclinaisonVitrageEnum,
		surface_totale_baie: z.number().gt(0),
		nb_baie: z.number().gt(0),
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
});

export type BaieEts = z.infer<typeof BaieEts>;

export const Ets = z.object({
	baie_ets_collection: z.array(BaieEts),
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		tv_coef_reduction_deperdition_id: z
			.number()
			.gte(1)
			.lte(283)
			.nullable()
			.optional(),
		enum_cfg_isolation_lnc_id: enums.CfgIsolationLncEnum,
		tv_coef_transparence_ets_id: z.number().gte(1).lte(21),
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
	donnee_intermediaire: z.object({
		coef_transparence_ets: z.number().gt(0),
		bver: z.number().gt(0),
	}),
});

export type Ets = z.infer<typeof Ets>;

export const Porte = z.object({
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		reference_paroi: z.string().nullable().optional(),
		reference_lnc: z.string().nullable().optional(),
		enum_cfg_isolation_lnc_id: enums.CfgIsolationLncEnum.nullable().optional(),
		enum_type_adjacence_id: enums.TypeAdjacenceEnum,
		tv_coef_reduction_deperdition_id: z
			.number()
			.gte(1)
			.lte(283)
			.nullable()
			.optional(),
		surface_aiu: z.number().gt(0).nullable().optional(),
		surface_aue: z.number().gte(0).nullable().optional(),
		surface_porte: z.number().gt(0),
		tv_uporte_id: z.number().gte(1).lte(11).nullable().optional(),
		enum_methode_saisie_uporte_id: enums.MethodeSaisieUporteEnum,
		enum_type_porte_id: enums.TypePorteEnum,
		uporte_saisi: z.number().gt(0).nullable().optional(),
		nb_porte: z.number().gt(0).nullable().optional(),
		largeur_dormant: z.number().gt(0).nullable().optional(),
		presence_retour_isolation: z.boolean().nullable().optional(),
		presence_joint: z.boolean(),
		enum_type_pose_id: enums.TypePoseEnum,
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
	donnee_intermediaire: z.object({
		uporte: z.number().gt(0),
		b: z.number().gte(0).lte(1),
	}),
});

export type Porte = z.infer<typeof Porte>;

export const MasqueLointainNonHomogene = z.object({
	tv_coef_masque_lointain_non_homogene_id: z.number().gte(1).lte(20),
});

export type MasqueLointainNonHomogene = z.infer<
	typeof MasqueLointainNonHomogene
>;

export const BaieVitreeDoubleFenetre = z.object({
	donnee_entree: z.object({
		tv_ug_id: z.number().gte(1).lte(181).nullable().optional(),
		enum_type_vitrage_id: enums.TypeVitrageEnum,
		enum_inclinaison_vitrage_id: enums.InclinaisonVitrageEnum,
		enum_type_gaz_lame_id: enums.TypeGazLameEnum.nullable().optional(),
		epaisseur_lame: z.number().gt(0).nullable().optional(),
		vitrage_vir: z.boolean().nullable().optional(),
		enum_methode_saisie_perf_vitrage_id: enums.MethodeSaisiePerfVitrageEnum,
		ug_saisi: z.number().gt(0).nullable().optional(),
		tv_uw_id: z.number().gte(1).lte(723).nullable().optional(),
		enum_type_materiaux_menuiserie_id: enums.TypeMateriauxMenuiserieEnum,
		enum_type_baie_id: enums.TypeBaieEnum,
		uw_saisi: z.number().gt(0).nullable().optional(),
		tv_sw_id: z.number().gte(1).lte(173).nullable().optional(),
		sw_saisi: z.number().gt(0).nullable().optional(),
		enum_type_pose_id: enums.TypePoseEnum,
	}),
	donnee_intermediaire: z.object({
		ug: z.number().gt(0).nullable().optional(),
		uw: z.number().gt(0),
		sw: z.number().gt(0),
	}),
});

export type BaieVitreeDoubleFenetre = z.infer<typeof BaieVitreeDoubleFenetre>;

export const BaieVitree = z.object({
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		reference_paroi: z.string().nullable().optional(),
		reference_lnc: z.string().nullable().optional(),
		tv_coef_reduction_deperdition_id: z
			.number()
			.gte(1)
			.lte(283)
			.nullable()
			.optional(),
		surface_aiu: z.number().gt(0).nullable().optional(),
		surface_aue: z.number().gte(0).nullable().optional(),
		enum_cfg_isolation_lnc_id: enums.CfgIsolationLncEnum.nullable().optional(),
		enum_type_adjacence_id: enums.TypeAdjacenceEnum,
		surface_totale_baie: z.number().gt(0),
		nb_baie: z.number().gt(0),
		tv_ug_id: z.number().gte(1).lte(181).nullable().optional(),
		enum_type_vitrage_id: enums.TypeVitrageEnum,
		enum_inclinaison_vitrage_id: enums.InclinaisonVitrageEnum,
		enum_type_gaz_lame_id: enums.TypeGazLameEnum.nullable().optional(),
		epaisseur_lame: z.number().gt(0).nullable().optional(),
		vitrage_vir: z.boolean().nullable().optional(),
		enum_methode_saisie_perf_vitrage_id: enums.MethodeSaisiePerfVitrageEnum,
		ug_saisi: z.number().gt(0).nullable().optional(),
		tv_uw_id: z.number().gte(1).lte(723).nullable().optional(),
		enum_type_materiaux_menuiserie_id: enums.TypeMateriauxMenuiserieEnum,
		enum_type_baie_id: enums.TypeBaieEnum,
		uw_saisi: z.number().gt(0).nullable().optional(),
		double_fenetre: z.boolean(),
		uw_1: z.number().gt(0).nullable().optional(),
		sw_1: z.number().gt(0).nullable().optional(),
		uw_2: z.number().gt(0).nullable().optional(),
		sw_2: z.number().gt(0).nullable().optional(),
		tv_deltar_id: z.number().gte(1).lte(7).nullable().optional(),
		tv_ujn_id: z.number().gte(1).lte(236).nullable().optional(),
		enum_type_fermeture_id: enums.TypeFermetureEnum,
		presence_protection_solaire_hors_fermeture: z.boolean(),
		ujn_saisi: z.number().gt(0).nullable().optional(),
		presence_retour_isolation: z.boolean(),
		presence_joint: z.boolean(),
		largeur_dormant: z.number().gt(0),
		tv_sw_id: z.number().gte(1).lte(173).nullable().optional(),
		sw_saisi: z.number().gt(0).nullable().optional(),
		enum_type_pose_id: enums.TypePoseEnum,
		enum_orientation_id: enums.OrientationEnum,
		tv_coef_masque_proche_id: z.number().gte(1).lte(19),
		tv_coef_masque_lointain_homogene_id: z
			.number()
			.gte(1)
			.lte(12)
			.nullable()
			.optional(),
		masque_lointain_non_homogene_collection: z
			.array(MasqueLointainNonHomogene)
			.nullable()
			.optional(),
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
	donnee_intermediaire: z.object({
		b: z.number().gte(0).lte(1),
		ug: z.number().gt(0).nullable().optional(),
		uw: z.number().gt(0),
		ujn: z.number().gt(0).nullable().optional(),
		u_menuiserie: z.number().gt(0),
		sw: z.number().gt(0),
		fe1: z.number().gt(0),
		fe2: z.number().gte(0),
	}),
	baie_vitree_double_fenetre: BaieVitreeDoubleFenetre.nullable().optional(),
});

export type BaieVitree = z.infer<typeof BaieVitree>;

export const PlancherHaut = z.object({
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		reference_lnc: z.string().nullable().optional(),
		tv_coef_reduction_deperdition_id: z
			.number()
			.gte(1)
			.lte(283)
			.nullable()
			.optional(),
		surface_aiu: z.number().gt(0).nullable().optional(),
		surface_aue: z.number().gte(0).nullable().optional(),
		enum_cfg_isolation_lnc_id: enums.CfgIsolationLncEnum.nullable().optional(),
		enum_type_adjacence_id: enums.TypeAdjacenceEnum,
		surface_paroi_opaque: z.number().gt(0),
		paroi_lourde: z.boolean(),
		uph0_saisi: z.number().gt(0).nullable().optional(),
		tv_uph0_id: z.number().gte(1).lte(14).nullable().optional(),
		enum_type_plancher_haut_id: enums.TypePlancherHautEnum,
		enum_methode_saisie_u0_id: enums.MethodeSaisieU0Enum,
		uph_saisi: z.number().gt(0).nullable().optional(),
		enum_type_isolation_id: enums.TypeIsolationEnum,
		enum_periode_isolation_id: enums.PeriodeIsolationEnum.nullable().optional(),
		resistance_isolation: z.number().gt(0).nullable().optional(),
		epaisseur_isolation: z.number().gt(0).nullable().optional(),
		tv_uph_id: z.number().gte(1).lte(96).nullable().optional(),
		enum_methode_saisie_u_id: enums.MethodeSaisieUEnum,
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
	donnee_intermediaire: z.object({
		b: z.number().gte(0).lte(1),
		uph: z.number().gt(0),
		uph0: z.number().gt(0).nullable().optional(),
	}),
});

export type PlancherHaut = z.infer<typeof PlancherHaut>;

export const PlancherBas = z.object({
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		reference_lnc: z.string().nullable().optional(),
		tv_coef_reduction_deperdition_id: z
			.number()
			.gte(1)
			.lte(283)
			.nullable()
			.optional(),
		surface_aiu: z.number().gt(0).nullable().optional(),
		surface_aue: z.number().gte(0).nullable().optional(),
		enum_cfg_isolation_lnc_id: enums.CfgIsolationLncEnum.nullable().optional(),
		enum_type_adjacence_id: enums.TypeAdjacenceEnum,
		surface_paroi_opaque: z.number().gt(0),
		paroi_lourde: z.boolean(),
		upb0_saisi: z.number().gt(0).nullable().optional(),
		tv_upb0_id: z.number().gte(1).lte(12).nullable().optional(),
		enum_type_plancher_bas_id: enums.TypePlancherBasEnum,
		enum_methode_saisie_u0_id: enums.MethodeSaisieU0Enum,
		upb_saisi: z.number().gt(0).nullable().optional(),
		enum_type_isolation_id: enums.TypeIsolationEnum,
		enum_periode_isolation_id: enums.PeriodeIsolationEnum.nullable().optional(),
		resistance_isolation: z.number().gt(0).nullable().optional(),
		epaisseur_isolation: z.number().gt(0).nullable().optional(),
		tv_upb_id: z.number().gte(1).lte(48).nullable().optional(),
		enum_methode_saisie_u_id: enums.MethodeSaisieUEnum,
		calcul_ue: z.boolean(),
		perimetre_ue: z.number().gt(0).nullable().optional(),
		surface_ue: z.number().gt(0).nullable().optional(),
		ue: z.number().gt(0).nullable().optional(),
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
	donnee_intermediaire: z.object({
		b: z.number().gte(0).lte(1),
		upb: z.number().gt(0),
		upb_final: z.number().gt(0),
		upb0: z.number().gt(0).nullable().optional(),
	}),
});

export type PlancherBas = z.infer<typeof PlancherBas>;

export const Mur = z.object({
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		reference_lnc: z.string().nullable().optional(),
		tv_coef_reduction_deperdition_id: z
			.number()
			.gte(1)
			.lte(283)
			.nullable()
			.optional(),
		surface_aiu: z.number().gt(0).nullable().optional(),
		surface_aue: z.number().gte(0).nullable().optional(),
		enum_cfg_isolation_lnc_id: enums.CfgIsolationLncEnum.nullable().optional(),
		enum_type_adjacence_id: enums.TypeAdjacenceEnum,
		enum_orientation_id: enums.OrientationEnum,
		surface_paroi_totale: z.number().gt(0).nullable().optional(),
		surface_paroi_opaque: z.number().gt(0),
		paroi_lourde: z.boolean(),
		umur0_saisi: z.number().gt(0).nullable().optional(),
		tv_umur0_id: z.number().gte(1).lte(157).nullable().optional(),
		epaisseur_structure: z.number().gt(0).nullable().optional(),
		enum_materiaux_structure_mur_id: enums.MateriauxStructureMurEnum,
		enum_methode_saisie_u0_id: enums.MethodeSaisieU0Enum,
		enduit_isolant_paroi_ancienne: z.boolean(),
		umur_saisi: z.number().gt(0).nullable().optional(),
		enum_type_doublage_id: enums.TypeDoublageEnum,
		enum_type_isolation_id: enums.TypeIsolationEnum,
		enum_periode_isolation_id: enums.PeriodeIsolationEnum.nullable().optional(),
		resistance_isolation: z.number().gt(0).nullable().optional(),
		epaisseur_isolation: z.number().gt(0).nullable().optional(),
		tv_umur_id: z.number().gte(1).lte(48).nullable().optional(),
		enum_methode_saisie_u_id: enums.MethodeSaisieUEnum,
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
	donnee_intermediaire: z.object({
		b: z.number().gte(0).lte(1),
		umur: z.number().gt(0),
		umur0: z.number().gt(0).nullable().optional(),
	}),
});

export type Mur = z.infer<typeof Mur>;

export const Inertie = z.object({
	inertie_plancher_bas_lourd: z.boolean(),
	inertie_plancher_haut_lourd: z.boolean(),
	inertie_paroi_verticale_lourd: z.boolean(),
	enum_classe_inertie_id: enums.ClasseInertieEnum,
});

export type Inertie = z.infer<typeof Inertie>;

export const Enveloppe = z.object({
	inertie: Inertie,
	mur_collection: z.array(Mur),
	plancher_bas_collection: z.array(PlancherBas),
	plancher_haut_collection: z.array(PlancherHaut),
	baie_vitree_collection: z.array(BaieVitree),
	porte_collection: z.array(Porte),
	ets_collection: z.array(Ets),
	pont_thermique_collection: z.array(PontThermique),
});

export type Enveloppe = z.infer<typeof Enveloppe>;

export const Ventilation = z.object({
	donnee_entree: z.object({
		surface_ventile: z.number().gt(0),
		description: z.string().nullable().optional(),
		reference: z.string(),
		plusieurs_facade_exposee: z.boolean(),
		tv_q4pa_conv_id: z.number().gte(1).lte(12).nullable().optional(),
		q4pa_conv_saisi: z.number().gt(0).nullable().optional(),
		enum_methode_saisie_q4pa_conv_id: enums.MethodeSaisieQ4paConvEnum,
		tv_debits_ventilation_id: z.number().gte(1).lte(38),
		enum_type_ventilation_id: enums.TypeVentilationEnum,
		ventilation_post_2012: z.boolean(),
		ref_produit_ventilation: z.string().nullable().optional(),
		cle_repartition_ventilation: z.number().gt(0).lte(1).nullable().optional(),
		enum_etat_composant_id: enums.EtatComposantEnum,
		enum_etat_ventilation_id: enums.EtatVentilationEnum.nullable().optional(),
	}),
	donnee_intermediaire: z.object({
		pvent_moy: z.number().gte(0).nullable().optional(),
		q4pa_conv: z.number().gt(0),
		conso_auxiliaire_ventilation: z.number().gte(0),
		hperm: z.number().gt(0),
		hvent: z.number().gte(0),
	}),
});

export type Ventilation = z.infer<typeof Ventilation>;

export const Climatisation = z.object({
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		surface_clim: z.number().gt(0),
		tv_seer_id: z.number().gte(1).lte(6).nullable().optional(),
		nombre_logement_echantillon: z.number().gt(0).nullable().optional(),
		enum_methode_calcul_conso_id: enums.MethodeCalculConsoEnum,
		enum_periode_installation_fr_id: enums.PeriodeInstallationFrEnum,
		cle_repartition_clim: z.number().gt(0).lte(1).nullable().optional(),
		enum_type_generateur_fr_id: enums.TypeGenerateurFrEnum,
		enum_type_energie_id: enums.TypeEnergieEnum.nullable().optional(),
		enum_methode_saisie_carac_sys_id: enums.MethodeSaisieCaracSysEnum,
		ref_produit_fr: z.string().nullable().optional(),
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
	donnee_intermediaire: z.object({
		eer: z.number().gt(0).lte(15),
		besoin_fr: z.number().gte(0),
		conso_fr: z.number().gte(0),
		conso_fr_depensier: z.number().gte(0),
	}),
});

export type Climatisation = z.infer<typeof Climatisation>;

/**
 * @rule enum_orientation_pv_id
 * @rule enum_inclinaison_pv_id
 */
export const PanneauxPv = z
	.object({
		surface_totale_capteurs: z.number().gt(0).nullable().optional(),
		ratio_virtualisation: z.number().gt(0).nullable().optional(),
		nombre_module: z.number().gt(0).nullable().optional(),
		tv_coef_orientation_pv_id: z.number().gte(1).lte(20).nullable().optional(),
		enum_orientation_pv_id: enums.OrientationPvEnum.nullable().optional(),
		enum_inclinaison_pv_id: enums.InclinaisonPvEnum.nullable().optional(),
	})
	.extend({
		enum_orientation_pv_id: enums.OrientationPvEnum.prefault("5"),
		enum_inclinaison_pv_id: enums.InclinaisonPvEnum.prefault("3"),
	});

export type PanneauxPv = z.infer<typeof PanneauxPv>;

export const ProductionElecEnr = z.object({
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		presence_production_pv: z.boolean(),
		enum_type_enr_id: enums.TypeEnrEnum,
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
	donnee_intermediaire: z
		.object({
			taux_autoproduction: z.number().gte(0).nullable().optional(),
			production_pv: z.number().gte(0),
			conso_elec_ac: z.number().gte(0),
		})
		.nullable()
		.optional(),
	panneaux_pv_collection: z.array(PanneauxPv),
});

export type ProductionElecEnr = z.infer<typeof ProductionElecEnr>;

export const GenerateurEcs = z.object({
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		reference_generateur_mixte: z.string().nullable().optional(),
		enum_type_generateur_ecs_id: enums.TypeGenerateurEcsEnum,
		ref_produit_generateur_ecs: z.string().nullable().optional(),
		enum_usage_generateur_id: enums.UsageGenerateurEnum,
		enum_type_energie_id: enums.TypeEnergieEnum,
		tv_generateur_combustion_id: z
			.number()
			.gte(1)
			.lte(93)
			.nullable()
			.optional(),
		enum_methode_saisie_carac_sys_id: enums.MethodeSaisieCaracSysEnum,
		tv_pertes_stockage_id: z.number().gte(1).lte(16).nullable().optional(),
		tv_scop_id: z.number().gte(1).lte(88).nullable().optional(),
		enum_periode_installation_ecs_thermo_id:
			enums.PeriodeInstallationEcsThermoEnum.nullable().optional(),
		identifiant_reseau_chaleur: z
			.string()
			.regex(/^[0-9]{4}[C-F]$/)
			.nullable()
			.optional(),
		date_arrete_reseau_chaleur: z.iso.date().nullable().optional(),
		tv_reseau_chaleur_id: z.number().gte(1).lte(797).nullable().optional(),
		enum_type_stockage_ecs_id: enums.TypeStockageEcsEnum,
		position_volume_chauffe: z.boolean(),
		position_volume_chauffe_stockage: z.boolean().nullable().optional(),
		volume_stockage: z.number().gte(0),
		presence_ventouse: z.boolean().nullable().optional(),
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
	donnee_intermediaire: z.object({
		pn: z.number().gt(100).nullable().optional(),
		qp0: z.number().gt(0).nullable().optional(),
		pveilleuse: z.number().gt(0).nullable().optional(),
		rpn: z.number().gt(0).lte(1.5).nullable().optional(),
		cop: z.number().gt(1).lte(8).nullable().optional(),
		ratio_besoin_ecs: z.number().gt(0).lte(1),
		rendement_generation: z.number().gt(0).lte(1.5).nullable().optional(),
		rendement_generation_stockage: z
			.number()
			.gt(0)
			.lte(1.5)
			.nullable()
			.optional(),
		conso_ecs: z.number().gte(0),
		conso_ecs_depensier: z.number().gte(0),
		rendement_stockage: z.number().gt(0).lte(1.08).nullable().optional(),
	}),
});

export type GenerateurEcs = z.infer<typeof GenerateurEcs>;

export const InstallationEcs = z.object({
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		enum_cfg_installation_ecs_id: enums.CfgInstallationEcsEnum,
		enum_type_installation_id: enums.TypeInstallationEnum,
		enum_methode_calcul_conso_id: enums.MethodeCalculConsoEnum,
		ratio_virtualisation: z.number().gt(0).nullable().optional(),
		cle_repartition_ecs: z.number().gt(0).lte(1).nullable().optional(),
		surface_habitable: z.number().gt(0),
		nombre_logement: z.number().gt(0),
		rdim: z.number().gt(0),
		nombre_niveau_installation_ecs: z.number().gt(0),
		fecs_saisi: z.number().gt(0).nullable().optional(),
		tv_facteur_couverture_solaire_id: z
			.number()
			.gte(1)
			.lte(48)
			.nullable()
			.optional(),
		enum_methode_saisie_fact_couv_sol_id:
			enums.MethodeSaisieFactCouvSolEnum.nullable().optional(),
		enum_type_installation_solaire_id:
			enums.TypeInstallationSolaireEnum.nullable().optional(),
		tv_rendement_distribution_ecs_id: z.number().gte(1).lte(8),
		enum_bouclage_reseau_ecs_id: enums.BouclageReseauEcsEnum,
		reseau_distribution_isole: z.boolean().nullable().optional(),
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
	donnee_intermediaire: z.object({
		rendement_distribution: z.number().gt(0).lte(1),
		besoin_ecs: z.number().gt(0),
		besoin_ecs_depensier: z.number().gt(0),
		fecs: z.number().gt(0).nullable().optional(),
		production_ecs_solaire: z.number().gt(0).nullable().optional(),
		conso_ecs: z.number().gte(0),
		conso_ecs_depensier: z.number().gte(0),
	}),
	generateur_ecs_collection: z.array(GenerateurEcs),
});

export type InstallationEcs = z.infer<typeof InstallationEcs>;

export const EmetteurChauffage = z.object({
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		surface_chauffee: z.number().gt(0),
		tv_rendement_emission_id: z.number().gte(1).lte(7),
		tv_rendement_distribution_ch_id: z.number().gte(1).lte(12),
		tv_rendement_regulation_id: z.number().gte(1).lte(15),
		enum_type_emission_distribution_id: enums.TypeEmissionDistributionEnum,
		tv_intermittence_id: z.number().gte(1).lte(188),
		reseau_distribution_isole: z.boolean().nullable().optional(),
		enum_equipement_intermittence_id: enums.EquipementIntermittenceEnum,
		enum_type_regulation_id: enums.TypeRegulationEnum,
		enum_periode_installation_emetteur_id:
			enums.PeriodeInstallationEmetteurEnum.nullable().optional(),
		enum_type_chauffage_id: enums.TypeChauffageEnum,
		enum_temp_distribution_ch_id: enums.TempDistributionChEnum,
		enum_lien_generateur_emetteur_id: enums.LienGenerateurEmetteurEnum,
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
	donnee_intermediaire: z.object({
		i0: z.number().gt(0).lte(1.2),
		rendement_emission: z.number().gt(0).lte(1),
		rendement_distribution: z.number().gt(0).lte(1),
		rendement_regulation: z.number().gt(0).lte(1),
	}),
});

export type EmetteurChauffage = z.infer<typeof EmetteurChauffage>;

export const GenerateurChauffage = z.object({
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		reference_generateur_mixte: z.string().nullable().optional(),
		ref_produit_generateur_ch: z.string().nullable().optional(),
		enum_type_generateur_ch_id: enums.TypeGenerateurChEnum,
		enum_usage_generateur_id: enums.UsageGenerateurEnum,
		enum_type_energie_id: enums.TypeEnergieEnum,
		position_volume_chauffe: z.boolean(),
		tv_rendement_generation_id: z.number().gte(1).lte(31).nullable().optional(),
		tv_scop_id: z.number().gte(1).lte(88).nullable().optional(),
		tv_temp_fonc_100_id: z.number().gte(1).lte(9).nullable().optional(),
		tv_temp_fonc_30_id: z.number().gte(1).lte(36).nullable().optional(),
		tv_generateur_combustion_id: z
			.number()
			.gte(1)
			.lte(93)
			.nullable()
			.optional(),
		tv_reseau_chaleur_id: z.number().gte(1).lte(797).nullable().optional(),
		identifiant_reseau_chaleur: z
			.string()
			.regex(/^[0-9]{4}[C-F]$/)
			.nullable()
			.optional(),
		date_arrete_reseau_chaleur: z.iso.date().nullable().optional(),
		n_radiateurs_gaz: z.number().gt(0).nullable().optional(),
		priorite_generateur_cascade: z.number().gt(0).nullable().optional(),
		presence_ventouse: z.boolean().nullable().optional(),
		presence_regulation_combustion: z.boolean().nullable().optional(),
		enum_methode_saisie_carac_sys_id: enums.MethodeSaisieCaracSysEnum,
		enum_lien_generateur_emetteur_id: enums.LienGenerateurEmetteurEnum,
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
	donnee_intermediaire: z.object({
		scop: z.number().gt(1).lte(8).nullable().optional(),
		pn: z.number().gt(100).nullable().optional(),
		qp0: z.number().gt(0).nullable().optional(),
		pveilleuse: z.number().gt(0).nullable().optional(),
		temp_fonc_30: z.number().gt(0).nullable().optional(),
		temp_fonc_100: z.number().gt(0).nullable().optional(),
		rpn: z.number().gt(0).lte(1.5).nullable().optional(),
		rpint: z.number().gt(0).lte(1.5).nullable().optional(),
		rendement_generation: z.number().gte(0).lte(1.5).nullable().optional(),
		conso_ch: z.number().gte(0),
		conso_ch_depensier: z.number().gte(0),
	}),
});

export type GenerateurChauffage = z.infer<typeof GenerateurChauffage>;

export const InstallationChauffage = z.object({
	donnee_entree: z.object({
		description: z.string().nullable().optional(),
		reference: z.string(),
		surface_chauffee: z.number().gt(0),
		nombre_logement_echantillon: z.number().gt(0).nullable().optional(),
		rdim: z.number().gt(0),
		nombre_niveau_installation_ch: z.number().gt(0),
		enum_cfg_installation_ch_id: enums.CfgInstallationChEnum,
		ratio_virtualisation: z.number().gt(0).lte(1).nullable().optional(),
		coef_ifc: z.number().gt(0).nullable().optional(),
		cle_repartition_ch: z.number().gt(0).lte(1).nullable().optional(),
		enum_type_installation_id: enums.TypeInstallationEnum,
		enum_methode_calcul_conso_id: enums.MethodeCalculConsoEnum,
		enum_methode_saisie_fact_couv_sol_id:
			enums.MethodeSaisieFactCouvSolEnum.nullable().optional(),
		tv_facteur_couverture_solaire_id: z
			.number()
			.gte(1)
			.lte(48)
			.nullable()
			.optional(),
		fch_saisi: z.number().gt(0).lte(1).nullable().optional(),
		enum_etat_composant_id: enums.EtatComposantEnum,
	}),
	donnee_intermediaire: z.object({
		besoin_ch: z.number().gte(0),
		besoin_ch_depensier: z.number().gte(0),
		production_ch_solaire: z.number().gt(0).nullable().optional(),
		fch: z.number().gt(0).lte(1).nullable().optional(),
		conso_ch: z.number().gte(0),
		conso_ch_depensier: z.number().gte(0),
	}),
	emetteur_chauffage_collection: z.array(EmetteurChauffage),
	generateur_chauffage_collection: z.array(GenerateurChauffage),
});

export type InstallationChauffage = z.infer<typeof InstallationChauffage>;

export const Deperdition = z.object({
	hvent: z.number().gte(0),
	hperm: z.number().gt(0),
	deperdition_renouvellement_air: z.number().gt(0),
	deperdition_mur: z.number().gte(0),
	deperdition_plancher_bas: z.number().gte(0),
	deperdition_plancher_haut: z.number().gte(0),
	deperdition_baie_vitree: z.number().gte(0),
	deperdition_porte: z.number().gte(0),
	deperdition_pont_thermique: z.number().gte(0),
	deperdition_enveloppe: z.number().gt(0),
});

export type Deperdition = z.infer<typeof Deperdition>;

export const ApportEtBesoin = z.object({
	surface_sud_equivalente: z.number().gte(0),
	apport_solaire_fr: z.number().gte(0),
	apport_interne_fr: z.number().gte(0),
	apport_solaire_ch: z.number().gte(0),
	apport_interne_ch: z.number().gt(0),
	fraction_apport_gratuit_ch: z.number().gt(0),
	fraction_apport_gratuit_depensier_ch: z.number().gte(0),
	pertes_distribution_ecs_recup: z.number().gte(0),
	pertes_distribution_ecs_recup_depensier: z.number().gte(0),
	pertes_stockage_ecs_recup: z.number().gte(0),
	pertes_generateur_ch_recup: z.number().gte(0),
	pertes_generateur_ch_recup_depensier: z.number().gte(0),
	nadeq: z.number().gte(0),
	v40_ecs_journalier: z.number().gte(0),
	v40_ecs_journalier_depensier: z.number().gte(0),
	besoin_ch: z.number().gte(0),
	besoin_ch_depensier: z.number().gte(0),
	besoin_ecs: z.number().gte(0),
	besoin_ecs_depensier: z.number().gte(0),
	besoin_fr: z.number().gte(0),
	besoin_fr_depensier: z.number().gte(0),
});

export type ApportEtBesoin = z.infer<typeof ApportEtBesoin>;

export const EfConso = z.object({
	conso_ch: z.number().gte(0),
	conso_ch_depensier: z.number().gte(0),
	conso_ecs: z.number().gte(0),
	conso_ecs_depensier: z.number().gte(0),
	conso_eclairage: z.number().gt(0),
	conso_auxiliaire_generation_ch: z.number().gte(0),
	conso_auxiliaire_generation_ch_depensier: z.number().gte(0),
	conso_auxiliaire_distribution_ch: z.number().gte(0),
	conso_auxiliaire_generation_ecs: z.number().gte(0),
	conso_auxiliaire_generation_ecs_depensier: z.number().gte(0),
	conso_auxiliaire_distribution_ecs: z.number().gte(0),
	conso_auxiliaire_distribution_fr: z.number().gte(0).nullable().optional(),
	conso_auxiliaire_ventilation: z.number().gte(0),
	conso_totale_auxiliaire: z.number().gte(0),
	conso_fr: z.number().gte(0),
	conso_fr_depensier: z.number().gte(0),
	conso_5_usages: z.number().gt(0),
	conso_5_usages_m2: z.number().gt(0),
});

export type EfConso = z.infer<typeof EfConso>;

export const EpConso = z.object({
	ep_conso_ch: z.number().gte(0),
	ep_conso_ch_depensier: z.number().gte(0),
	ep_conso_ecs: z.number().gte(0),
	ep_conso_ecs_depensier: z.number().gte(0),
	ep_conso_eclairage: z.number().gt(0),
	ep_conso_auxiliaire_generation_ch: z.number().gte(0),
	ep_conso_auxiliaire_generation_ch_depensier: z.number().gte(0),
	ep_conso_auxiliaire_distribution_ch: z.number().gte(0),
	ep_conso_auxiliaire_generation_ecs: z.number().gte(0),
	ep_conso_auxiliaire_generation_ecs_depensier: z.number().gte(0),
	ep_conso_auxiliaire_distribution_ecs: z.number().gte(0),
	ep_conso_auxiliaire_distribution_fr: z.number().gte(0).nullable().optional(),
	ep_conso_auxiliaire_ventilation: z.number().gte(0),
	ep_conso_totale_auxiliaire: z.number().gte(0),
	ep_conso_fr: z.number().gte(0),
	ep_conso_fr_depensier: z.number().gte(0),
	ep_conso_5_usages: z.number().gt(0),
	ep_conso_5_usages_m2: z.number().gt(0),
	classe_bilan_dpe: enums.ClasseEtiquetteEnum,
});

export type EpConso = z.infer<typeof EpConso>;

export const EmissionGes = z.object({
	emission_ges_ch: z.number().gte(0),
	emission_ges_ch_depensier: z.number().gte(0),
	emission_ges_ecs: z.number().gte(0),
	emission_ges_ecs_depensier: z.number().gte(0),
	emission_ges_eclairage: z.number().gt(0),
	emission_ges_auxiliaire_generation_ch: z.number().gte(0),
	emission_ges_auxiliaire_generation_ch_depensier: z.number().gte(0),
	emission_ges_auxiliaire_distribution_ch: z.number().gte(0),
	emission_ges_auxiliaire_generation_ecs: z.number().gte(0),
	emission_ges_auxiliaire_generation_ecs_depensier: z.number().gte(0),
	emission_ges_auxiliaire_distribution_ecs: z.number().gte(0),
	emission_ges_auxiliaire_distribution_fr: z
		.number()
		.gte(0)
		.nullable()
		.optional(),
	emission_ges_auxiliaire_ventilation: z.number().gte(0),
	emission_ges_totale_auxiliaire: z.number().gte(0),
	emission_ges_fr: z.number().gte(0),
	emission_ges_fr_depensier: z.number().gte(0),
	emission_ges_5_usages: z.number().gte(0),
	emission_ges_5_usages_m2: z.number().gte(0),
	classe_emission_ges: enums.ClasseEtiquetteEnum,
});

export type EmissionGes = z.infer<typeof EmissionGes>;

export const Cout = z.object({
	cout_ch: z.number().gte(0),
	cout_ch_depensier: z.number().gte(0),
	cout_ecs: z.number().gte(0),
	cout_ecs_depensier: z.number().gte(0),
	cout_eclairage: z.number().gt(0),
	cout_auxiliaire_generation_ch: z.number().gte(0),
	cout_auxiliaire_generation_ch_depensier: z.number().gte(0),
	cout_auxiliaire_distribution_ch: z.number().gte(0),
	cout_auxiliaire_generation_ecs: z.number().gte(0),
	cout_auxiliaire_generation_ecs_depensier: z.number().gte(0),
	cout_auxiliaire_distribution_ecs: z.number().gte(0),
	cout_auxiliaire_distribution_fr: z.number().gte(0).nullable().optional(),
	cout_auxiliaire_ventilation: z.number().gte(0),
	cout_total_auxiliaire: z.number().gte(0),
	cout_fr: z.number().gte(0),
	cout_fr_depensier: z.number().gte(0),
	cout_5_usages: z.number().gt(0),
});

export type Cout = z.infer<typeof Cout>;

export const ProductionElectricite = z.object({
	production_pv: z.number().gte(0),
	conso_elec_ac: z.number().gte(0),
	conso_elec_ac_ch: z.number().gte(0),
	conso_elec_ac_ecs: z.number().gte(0),
	conso_elec_ac_fr: z.number().gte(0),
	conso_elec_ac_eclairage: z.number().gte(0),
	conso_elec_ac_auxiliaire: z.number().gte(0),
	conso_elec_ac_autre_usage: z.number().gte(0),
});

export type ProductionElectricite = z.infer<typeof ProductionElectricite>;

export const SortieParEnergie = z.object({
	enum_type_energie_id: enums.TypeEnergieEnum,
	conso_ch: z.number().gte(0),
	conso_ecs: z.number().gte(0),
	conso_5_usages: z.number().gt(0),
	emission_ges_ch: z.number().gte(0),
	emission_ges_ecs: z.number().gte(0),
	emission_ges_5_usages: z.number().gte(0),
	cout_ch: z.number().gte(0),
	cout_ecs: z.number().gte(0),
	cout_5_usages: z.number().gte(0),
});

export type SortieParEnergie = z.infer<typeof SortieParEnergie>;

export const ConfortEte = z.object({
	isolation_toiture: z.boolean().nullable().optional(),
	protection_solaire_exterieure: z.boolean(),
	aspect_traversant: z.boolean().nullable().optional(),
	brasseur_air: z.boolean().nullable().optional(),
	inertie_lourde: z.boolean(),
	enum_indicateur_confort_ete_id: enums.IndicateurConfortEteEnum,
});

export type ConfortEte = z.infer<typeof ConfortEte>;

export const QualiteIsolation = z.object({
	ubat: z.number().gt(0),
	ubat_base: z.number().gt(0).nullable().optional(),
	qualite_isol_enveloppe: enums.QualiteComposantEnum,
	qualite_isol_mur: enums.QualiteComposantEnum.nullable().optional(),
	qualite_isol_plancher_haut_toit_terrasse:
		enums.QualiteComposantEnum.nullable().optional(),
	qualite_isol_plancher_haut_comble_perdu:
		enums.QualiteComposantEnum.nullable().optional(),
	qualite_isol_plancher_haut_comble_amenage:
		enums.QualiteComposantEnum.nullable().optional(),
	qualite_isol_plancher_bas: enums.QualiteComposantEnum.nullable().optional(),
	qualite_isol_menuiserie: enums.QualiteComposantEnum,
});

export type QualiteIsolation = z.infer<typeof QualiteIsolation>;

export const Sortie = z.object({
	deperdition: Deperdition,
	apport_et_besoin: ApportEtBesoin,
	ef_conso: EfConso,
	ep_conso: EpConso,
	emission_ges: EmissionGes,
	cout: Cout,
	production_electricite: ProductionElectricite,
	sortie_par_energie_collection: z.array(SortieParEnergie),
	confort_ete: ConfortEte.nullable().optional(),
	qualite_isolation: QualiteIsolation,
});

export type Sortie = z.infer<typeof Sortie>;

export const DescriptionTravaux = z.object({
	description: z.string().optional().nullable(),
	enum_picto_travaux_id: enums.PictoTravauxEnum,
});

export type DescriptionTravaux = z.infer<typeof DescriptionTravaux>;

const IsolationParoi = z.object({
	resistance_isolant: z.number().gt(0),
	surface_isolant: z.number().gt(0),
});

export const CaracteristiquesTravaux = z.union([
	z.object({ isolation_mur_ite: IsolationParoi }),
	z.object({ isolation_mur_iti: IsolationParoi }),
	z.object({ isolation_sous_rampants: IsolationParoi }),
	z.object({ isolation_combles_non_amenages: IsolationParoi }),
	z.object({ isolation_toiture_terrasse: IsolationParoi }),
	z.object({ isolation_planchers_bas: IsolationParoi }),
	z.object({
		menuiseries_double_vitrage: z.object({
			uw: z.number().gt(0),
			sw: z.number().gt(0),
			nombre_fenetres: z.number().gt(0),
		}),
	}),
	z.object({
		menuiseries_triple_vitrage: z.object({
			uw: z.number().gt(0),
			sw: z.number().gt(0),
			nombre_fenetres: z.number().gt(0),
		}),
	}),
	z.object({ pac_geothermique: z.object({ scop: z.number().gt(1).lte(8) }) }),
	z.object({ pac_eau_eau: z.object({ scop: z.number().gt(1).lte(8) }) }),
	z.object({ pac_air_eau: z.object({ scop: z.number().gt(1).lte(8) }) }),
	z.object({ pac_air_air: z.object({ scop: z.number().gt(1).lte(8) }) }),
	z.object({
		chauffe_eau_thermodynamique: z.object({ cop: z.number().gt(1).lt(8) }),
	}),
	z.object({
		ballon_ecs_effet_joule: z.object({ volume_stockage: z.number().gte(5) }),
	}),
]);

export type CaracteristiquesTravaux = z.infer<typeof CaracteristiquesTravaux>;

export const Travaux = z.object({
	enum_lot_travaux_audit_id: enums.LotTravauxAuditEnum,
	enum_type_travaux_id: enums.TypeTravauxEnum,
	reference_collection: z.array(z.string()),
	cout: z.number().gte(0).nullable().optional(),
	cout_min: z.number().gte(0).nullable().optional(),
	cout_max: z.number().gte(0).nullable().optional(),
	description_travaux_collection: z.array(DescriptionTravaux),
	caracteristiques_travaux: CaracteristiquesTravaux.nullable().optional(),
});

export type Travaux = z.infer<typeof Travaux>;

export const TravauxInduits = z.object({
	cout: z.number().gte(0).nullable().optional(),
	cout_min: z.number().gte(0).nullable().optional(),
	cout_max: z.number().gte(0).nullable().optional(),
	description: z.string().optional().nullable(),
});

export type TravauxInduits = z.infer<typeof TravauxInduits>;

export const TravauxResume = z.object({
	enum_travaux_resume_id: enums.TravauxResumeEnum,
});

export type TravauxResume = z.infer<typeof TravauxResume>;

export const EtapeTravaux = z.object({
	ep_conso_ch_m2: z.number().gte(0),
	ep_conso_ecs_m2: z.number().gte(0),
	ep_conso_eclairage_m2: z.number().gt(0),
	ep_conso_totale_auxiliaire_m2: z.number().gte(0),
	ep_conso_fr_m2: z.number().gte(0),
	ep_conso_5_usages_m2: z.number().gt(0),
	ep_conso_5_usages_m2_sans_ac: z.number().gt(0),
	ef_conso_ch_m2: z.number().gte(0),
	ef_conso_ecs_m2: z.number().gte(0),
	ef_conso_eclairage_m2: z.number().gt(0),
	ef_conso_totale_auxiliaire_m2: z.number().gte(0),
	ef_conso_fr_m2: z.number().gte(0),
	ef_conso_5_usages_m2: z.number().gt(0),
	ef_conso_5_usages_m2_sans_ac: z.number().gt(0),
	emission_ges_5_usages_m2: z.number().gte(0),
	classe_emission_ges: enums.ClasseEtiquetteEnum,
	classe_bilan_dpe: enums.ClasseEtiquetteEnum,
	cout: z.number().gte(0).nullable().optional(),
	cout_min: z.number().gte(0).nullable().optional(),
	cout_max: z.number().gte(0).nullable().optional(),
	ep_conso_5_usages_m2_gain: z.number(),
	ep_conso_5_usages_m2_gain_relatif: z.number().gte(-20).lte(20),
	ef_conso_5_usages_m2_gain: z.number(),
	ef_conso_5_usages_m2_gain_relatif: z.number().gte(-20).lte(20),
	emission_ges_5_usages_m2_gain: z.number(),
	emission_ges_5_usages_m2_gain_relatif: z.number().gte(-20).lte(20),
	facture_gain: z.number(),
	cout_cumule: z.number().gte(0).nullable().optional(),
	cout_cumule_min: z.number().gte(0).nullable().optional(),
	cout_cumule_max: z.number().gte(0).nullable().optional(),
	ep_conso_5_usages_m2_gain_cumule: z.number(),
	ep_conso_5_usages_m2_gain_cumule_relatif: z.number().gte(-20).lte(20),
	ef_conso_5_usages_m2_gain_cumule: z.number(),
	ef_conso_5_usages_m2_gain_cumule_relatif: z.number().gte(-20).lte(20),
	emission_ges_5_usages_m2_gain_cumule: z.number(),
	emission_ges_5_usages_m2_gain_cumule_relatif: z.number().gte(-20).lte(20),
	facture_gain_cumule: z.number(),
	aide_financiere_locale: z.string(),
	aide_financiere_nationale: z.string(),
	travaux_collection: z.array(Travaux),
	travaux_induits_collection: z.array(TravauxInduits),
	travaux_resume_collection: z.array(TravauxResume),
});

export type EtapeTravaux = z.infer<typeof EtapeTravaux>;

export const DescriptionDuBien = z.object({
	enum_rubrique_description_id: enums.RubriqueDescriptionEnum,
	description: z.string().optional().nullable(),
});

export type DescriptionDuBien = z.infer<typeof DescriptionDuBien>;

export const DescriptifEnveloppe = z.object({
	nom: z.string(),
	description: z.string().optional().nullable(),
	enum_categorie_descriptif_enveloppe_id:
		enums.CategorieDescriptifEnveloppeEnum,
	qualite_isol: enums.QualiteComposantEnum,
});

export type DescriptifEnveloppe = z.infer<typeof DescriptifEnveloppe>;

export const DescriptifEquipements = z.object({
	description: z.string().optional().nullable(),
	description_etat_systeme: z.string().nullable().optional(),
	enum_categorie_descriptif_sys_id: enums.CategorieDescriptifSysEnum,
});

export type DescriptifEquipements = z.infer<typeof DescriptifEquipements>;

export const VueEnsembleLogement = z.object({
	description_du_bien_collection: z.array(DescriptionDuBien),
	descriptif_enveloppe_collection: z.array(DescriptifEnveloppe),
	descriptif_equipements_collection: z.array(DescriptifEquipements),
});

export type VueEnsembleLogement = z.infer<typeof VueEnsembleLogement>;

export const PathologieCaracteristique = z.object({
	description: z.string().optional().nullable(),
	conseil: z.string().nullable().optional(),
	enum_type_observation_id: enums.TypeObservationEnum,
	uri_interne_image: z.string().nullable().optional(),
});

export type PathologieCaracteristique = z.infer<
	typeof PathologieCaracteristique
>;

export const RecommandationScenario = z.object({
	recommandation: z.string(),
	enum_scenario_id: enums.ScenarioEnum,
});

export type RecommandationScenario = z.infer<typeof RecommandationScenario>;

export const ExpertiseAuditeur = z.object({
	pathologie_caracteristique_collection: z.array(PathologieCaracteristique),
	recommandation_auditeur_collection: z.array(RecommandationScenario),
	explications_personnalisees: z.string(),
	observations_auditeur: z.string(),
});

export type ExpertiseAuditeur = z.infer<typeof ExpertiseAuditeur>;

export const DescriptifEnr = z.object({
	description: z.string().optional().nullable(),
	enum_categorie_enr_descriptif_id: enums.CategorieEnrDescriptifEnum,
});

export type DescriptifEnr = z.infer<typeof DescriptifEnr>;

export const DescriptifSimplifie = z.object({
	description: z.string().optional().nullable(),
	enum_categorie_descriptif_simplifie_id:
		enums.CategorieDescriptifSimplifieEnum,
});

export type DescriptifSimplifie = z.infer<typeof DescriptifSimplifie>;

export const SousFicheTechnique = z.object({
	description: z.string().optional().nullable(),
	valeur: z.string().optional().nullable(),
	detail_origine_donnee: z.string().nullable().optional(),
	enum_origine_donnee_id: enums.OrigineDonneeEnum,
});

export type SousFicheTechnique = z.infer<typeof SousFicheTechnique>;

export const FicheTechnique = z.object({
	enum_categorie_fiche_technique_id: enums.CategorieFicheTechniqueEnum,
	sous_fiche_technique_collection: z.array(SousFicheTechnique),
});

export type FicheTechnique = z.infer<typeof FicheTechnique>;

export const Justificatif = z.object({
	description: z.string().optional().nullable(),
	enum_type_justificatif_audit_id: enums.TypeJustificatifEnum,
});

export type Justificatif = z.infer<typeof Justificatif>;

export const JustificatifAudit = z.object({
	description: z.string().optional().nullable(),
	enum_type_justificatif_audit_id: enums.TypeJustificatifAuditEnum,
});

export type JustificatifAudit = z.infer<typeof JustificatifAudit>;

export const DescriptifGesteEntretien = z.object({
	description: z.string().optional().nullable(),
	enum_picto_geste_entretien_id: enums.PictoGesteEntretienEnum,
	categorie_geste_entretien: z.string(),
});

export type DescriptifGesteEntretien = z.infer<typeof DescriptifGesteEntretien>;

export const PackTravaux = z.object({
	enum_num_pack_travaux_id: enums.NumPackTravauxEnum,
	conso_5_usages_apres_travaux: z.number().gt(0).nullable().optional(),
	emission_ges_5_usages_apres_travaux: z.number().gte(0).nullable().optional(),
	cout_pack_travaux_min: z.number().gt(0).nullable().optional(),
	cout_pack_travaux_max: z.number().gt(0).nullable().optional(),
	travaux_collection: z.array(Travaux),
});

export type PackTravaux = z.infer<typeof PackTravaux>;

export const DescriptifTravaux = z.object({
	pack_travaux_collection: z.array(PackTravaux),
	commentaire_travaux: z.string().nullable().optional(),
});

export type DescriptifTravaux = z.infer<typeof DescriptifTravaux>;

export const Logement = z.object({
	caracteristique_generale: CaracteristiqueGenerale,
	meteo: Meteo,
	enveloppe: Enveloppe,
	ventilation_collection: z.array(Ventilation),
	climatisation_collection: z.array(Climatisation),
	production_elec_enr: ProductionElecEnr.nullable().optional(),
	installation_ecs_collection: z.array(InstallationEcs),
	installation_chauffage_collection: z.array(InstallationChauffage),
	sortie: Sortie,
	etape_travaux: EtapeTravaux.nullable().optional(),
});

export type Logement = z.infer<typeof Logement>;

/**
 * description optionnelle
 */
export const LogementVisite = z.object({
	description: z.string().nullable().optional(),
	enum_position_etage_logement_id: enums.PositionEtageLogementEnum,
	enum_typologie_logement_id: enums.TypologieLogementEnum,
	surface_habitable_logement: z.number().gt(0),
});

export type LogementVisite = z.infer<typeof LogementVisite>;
