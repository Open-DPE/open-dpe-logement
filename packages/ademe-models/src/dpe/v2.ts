import * as z from "zod";
import * as common from "../common/types.dpe.js";
import {
	CategorieDescriptifSimplifieEnum,
	VersionDpeEnum,
} from "../common/enums.js";

export * from "../common/types.dpe.js";

/**
 * DPEv2 - TypeScript definitions (versions 2 et 2.1)
 * Source : DPEv2.xsd
 *
 * Dérivé de la projection DPE du modèle commun (DPE v2.6).
 *
 * Particularité : les références internes des composants (`reference`) sont
 * optionnelles.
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
 * {@linkcode Logement}
 * {@linkcode LogementVisite}
 * {@linkcode DescriptifSimplifie}
 * {@linkcode DPEBase}
 * {@linkcode DPELogement}
 * {@linkcode DPEImmeuble}
 * {@linkcode DPE}
 */

/** Référence interne d'un composant : optionnelle en v2 (obligatoire à partir de v2.2). */
const reference = z.string().nullable().optional();

// ─── Administratif ──────────────────────────────────────────────────────────

export const Adresse = common.Adresse.omit({
	// Introduits en v2.2 / v2.3
	label_brut_avec_complement: true,
	ban_id_ban_adresse: true,
});

export type Adresse = z.infer<typeof Adresse>;

export const Geolocalisation = common.Geolocalisation.omit({
	// Introduits en v2.2
	numero_fiscal_local: true,
	id_batiment_rnb: true,
}).extend({
	// Texte libre : formats (motifs) imposés à partir de v2.2
	invar_logement: z.string().nullable().optional(),
	idpar: z.string().nullable().optional(),
	adresses: common.Geolocalisation.shape.adresses.extend({
		adresse_bien: Adresse,
		adresse_proprietaire_installation_commune: Adresse.nullable().optional(),
	}),
});

export type Geolocalisation = z.infer<typeof Geolocalisation>;

export const Administratif = common.Administratif.omit({
	// Introduits en v2.2 / v2.5
	reference_interne_projet: true,
	horodatage_historisation: true,
}).extend({
	geolocalisation: Geolocalisation,
	enum_version_id: VersionDpeEnum.exclude([
		VersionDpeEnum.enum["2.3"],
		VersionDpeEnum.enum["2.4"],
		VersionDpeEnum.enum["2.5"],
		VersionDpeEnum.enum["2.6"],
	]),
});

export type Administratif = z.infer<typeof Administratif>;

// ─── Logement ───────────────────────────────────────────────────────────────

export const Meteo = common.Meteo.omit({
	// Introduit en v2.2
	altitude: true,
});

export type Meteo = z.infer<typeof Meteo>;

export const CaracteristiqueGenerale = common.CaracteristiqueGenerale.omit({
	// Introduit en v2.2
	enum_calcul_echantillonnage_id: true,
});

export type CaracteristiqueGenerale = z.infer<typeof CaracteristiqueGenerale>;

// ─── Enveloppe ──────────────────────────────────────────────────────────────

export const PontThermique = common.PontThermique.extend({
	donnee_entree: common.PontThermique.shape.donnee_entree.extend({
		reference,
		pourcentage_valeur_pont_thermique:
			common.PontThermique.shape.donnee_entree.shape.pourcentage_valeur_pont_thermique
				.nullable()
				.optional(),
	}),
});

export type PontThermique = z.infer<typeof PontThermique>;

export const BaieEts = common.BaieEts.extend({
	donnee_entree: common.BaieEts.shape.donnee_entree.extend({ reference }),
});

export type BaieEts = z.infer<typeof BaieEts>;

export const Ets = common.Ets.extend({
	donnee_entree: common.Ets.shape.donnee_entree.extend({ reference }),
	baie_ets_collection: z.array(BaieEts),
});

export type Ets = z.infer<typeof Ets>;

export const Porte = common.Porte.extend({
	donnee_entree: common.Porte.shape.donnee_entree
		.omit({
			// Introduit en v2.2
			presence_joint: true,
		})
		.extend({
			reference,
			enum_type_pose_id:
				common.Porte.shape.donnee_entree.shape.enum_type_pose_id
					.nullable()
					.optional(),
		}),
});

export type Porte = z.infer<typeof Porte>;

export const BaieVitree = common.BaieVitree.omit({
	// Introduit en v2.2
	baie_vitree_double_fenetre: true,
}).extend({
	donnee_entree: common.BaieVitree.shape.donnee_entree
		.omit({
			// Introduits en v2.2
			presence_joint: true,
			presence_protection_solaire_hors_fermeture: true,
		})
		.extend({ reference }),
});

export type BaieVitree = z.infer<typeof BaieVitree>;

export const PlancherHaut = common.PlancherHaut.extend({
	donnee_entree: common.PlancherHaut.shape.donnee_entree
		.omit({
			// Introduit en v2.4
			paroi_lourde: true,
		})
		.extend({ reference }),
});

export type PlancherHaut = z.infer<typeof PlancherHaut>;

export const PlancherBas = common.PlancherBas.extend({
	donnee_entree: common.PlancherBas.shape.donnee_entree
		.omit({
			// Introduit en v2.4
			paroi_lourde: true,
		})
		.extend({ reference }),
});

export type PlancherBas = z.infer<typeof PlancherBas>;

export const Mur = common.Mur.extend({
	donnee_entree: common.Mur.shape.donnee_entree
		.omit({
			// Introduits en v2.2 / v2.4
			enduit_isolant_paroi_ancienne: true,
			paroi_lourde: true,
		})
		.extend({
			reference,
			// Optionnel en v2.2, retiré en v2.3
			paroi_ancienne: z.boolean(),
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
	donnee_entree: common.Ventilation.shape.donnee_entree.extend({ reference }),
});

export type Ventilation = z.infer<typeof Ventilation>;

/** Besoins et consommations de froid strictement positifs (nuls autorisés en v2.6). */
export const Climatisation = common.Climatisation.extend({
	donnee_entree: common.Climatisation.shape.donnee_entree.extend({
		reference,
	}),
	donnee_intermediaire: common.Climatisation.shape.donnee_intermediaire.extend({
		besoin_fr: z.number().gt(0),
		conso_fr: z.number().gt(0),
		conso_fr_depensier: z.number().gt(0),
	}),
});

export type Climatisation = z.infer<typeof Climatisation>;

export const ProductionElecEnr = common.ProductionElecEnr.extend({
	donnee_entree: common.ProductionElecEnr.shape.donnee_entree.extend({
		reference,
	}),
});

export type ProductionElecEnr = z.infer<typeof ProductionElecEnr>;

export const GenerateurEcs = common.GenerateurEcs.extend({
	donnee_entree: common.GenerateurEcs.shape.donnee_entree
		.omit({
			// Introduit en v2.2
			date_arrete_reseau_chaleur: true,
		})
		.extend({ reference }),
});

export type GenerateurEcs = z.infer<typeof GenerateurEcs>;

export const InstallationEcs = common.InstallationEcs.extend({
	donnee_entree: common.InstallationEcs.shape.donnee_entree
		.omit({
			// Introduit en v2.2
			rdim: true,
		})
		.extend({ reference }),
	generateur_ecs_collection: z.array(GenerateurEcs),
});

export type InstallationEcs = z.infer<typeof InstallationEcs>;

export const EmetteurChauffage = common.EmetteurChauffage.extend({
	donnee_entree: common.EmetteurChauffage.shape.donnee_entree.extend({
		reference,
	}),
});

export type EmetteurChauffage = z.infer<typeof EmetteurChauffage>;

export const GenerateurChauffage = common.GenerateurChauffage.extend({
	donnee_entree: common.GenerateurChauffage.shape.donnee_entree
		.omit({
			// Introduit en v2.2
			date_arrete_reseau_chaleur: true,
		})
		.extend({ reference }),
});

export type GenerateurChauffage = z.infer<typeof GenerateurChauffage>;

export const InstallationChauffage = common.InstallationChauffage.extend({
	donnee_entree: common.InstallationChauffage.shape.donnee_entree
		.omit({
			// Introduit en v2.2
			rdim: true,
		})
		.extend({ reference }),
	/** Besoins de chauffage strictement positifs (nuls autorisés à partir de v2.2). */
	donnee_intermediaire:
		common.InstallationChauffage.shape.donnee_intermediaire.extend({
			besoin_ch: z.number().gt(0),
			besoin_ch_depensier: z.number().gt(0),
		}),
	emetteur_chauffage_collection: z.array(EmetteurChauffage),
	generateur_chauffage_collection: z.array(GenerateurChauffage),
});

export type InstallationChauffage = z.infer<typeof InstallationChauffage>;

export const Logement = common.Logement.extend({
	meteo: Meteo,
	caracteristique_generale: CaracteristiqueGenerale,
	enveloppe: Enveloppe,
	ventilation_collection: z.array(Ventilation),
	climatisation_collection: z.array(Climatisation),
	production_elec_enr: ProductionElecEnr.nullable().optional(),
	installation_ecs_collection: z.array(InstallationEcs),
	installation_chauffage_collection: z.array(InstallationChauffage),
});

export type Logement = z.infer<typeof Logement>;

export const LogementVisite = common.LogementVisite.omit({
	// Introduit en v2.2
	surface_habitable_logement: true,
});

export type LogementVisite = z.infer<typeof LogementVisite>;

export const DescriptifSimplifie = common.DescriptifSimplifie.extend({
	enum_categorie_descriptif_simplifie_id:
		CategorieDescriptifSimplifieEnum.exclude([
			CategorieDescriptifSimplifieEnum.enum["10"],
		]),
});

export type DescriptifSimplifie = z.infer<typeof DescriptifSimplifie>;

export const DPEBase = common.DPEBase.extend({
	administratif: Administratif,
	descriptif_simplifie_collection: z.array(DescriptifSimplifie),
});

export type DPEBase = z.infer<typeof DPEBase>;

export const DPELogement = common.DPELogement.extend({
	administratif: Administratif,
	descriptif_simplifie_collection: z.array(DescriptifSimplifie),
	logement: Logement,
});

export type DPELogement = z.infer<typeof DPELogement>;

/** Règles additionnelles de cohérence : DPE à l'immeuble. */
export const DPEImmeuble = common.DPEImmeuble.extend({
	administratif: Administratif,
	logement: Logement,
	dpe_immeuble: z.object({
		logement_visite_collection: z.array(LogementVisite),
	}),
	descriptif_simplifie_collection: z.array(DescriptifSimplifie),
});

export type DPEImmeuble = z.infer<typeof DPEImmeuble>;

export const DPE = z.union([DPELogement, DPEImmeuble]);

export type DPE = z.infer<typeof DPE>;
