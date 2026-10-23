import * as z from "zod";
import * as common from "../common/types.dpe.js";
import { VersionDpeEnum } from "../common/enums.js";

export * from "../common/types.dpe.js";

/**
 * DPEv2.2 - TypeScript definitions
 * Source : DPEv2.2.xsd
 *
 * Dérivé de la projection DPE du modèle commun (DPE v2.6).
 *
 * {@linkcode Adresse}
 * {@linkcode Geolocalisation}
 * {@linkcode Administratif}
 * {@linkcode Mur}
 * {@linkcode PlancherBas}
 * {@linkcode PlancherHaut}
 * {@linkcode BaieVitree}
 * {@linkcode Porte}
 * {@linkcode Enveloppe}
 * {@linkcode Climatisation}
 * {@linkcode InstallationEcs}
 * {@linkcode InstallationChauffage}
 * {@linkcode Logement}
 * {@linkcode LogementVisite}
 * {@linkcode DPEBase}
 * {@linkcode DPELogement}
 * {@linkcode DPEImmeuble}
 * {@linkcode DPE}
 */

export const Adresse = common.Adresse.omit({
	// Introduit en v2.3
	ban_id_ban_adresse: true,
}).extend({
	label_brut_avec_complement: common.Adresse.shape.label_brut_avec_complement
		.nullable()
		.optional(),
});

export type Adresse = z.infer<typeof Adresse>;

export const Geolocalisation = common.Geolocalisation.extend({
	adresses: common.Geolocalisation.shape.adresses.extend({
		adresse_bien: Adresse,
		adresse_proprietaire_installation_commune: Adresse.nullable().optional(),
	}),
});

export type Geolocalisation = z.infer<typeof Geolocalisation>;

export const Administratif = common.Administratif.omit({
	// Introduit en v2.5
	horodatage_historisation: true,
}).extend({
	geolocalisation: Geolocalisation,
	enum_version_id: VersionDpeEnum.exclude([
		VersionDpeEnum.enum["2.4"],
		VersionDpeEnum.enum["2.5"],
		VersionDpeEnum.enum["2.6"],
	]),
});

export type Administratif = z.infer<typeof Administratif>;

// `paroi_lourde` : introduit en v2.4

export const Mur = common.Mur.extend({
	donnee_entree: common.Mur.shape.donnee_entree
		.omit({ paroi_lourde: true })
		.extend({
			// Retiré en v2.3
			paroi_ancienne: z.boolean().nullable().optional(),
			enduit_isolant_paroi_ancienne:
				common.Mur.shape.donnee_entree.shape.enduit_isolant_paroi_ancienne
					.nullable()
					.optional(),
		}),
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

export const BaieVitree = common.BaieVitree.extend({
	donnee_entree: common.BaieVitree.shape.donnee_entree.extend({
		presence_joint: common.BaieVitree.shape.donnee_entree.shape.presence_joint
			.nullable()
			.optional(),
		presence_protection_solaire_hors_fermeture:
			common.BaieVitree.shape.donnee_entree.shape.presence_protection_solaire_hors_fermeture
				.nullable()
				.optional(),
	}),
});

export type BaieVitree = z.infer<typeof BaieVitree>;

export const Porte = common.Porte.extend({
	donnee_entree: common.Porte.shape.donnee_entree.extend({
		presence_joint: common.Porte.shape.donnee_entree.shape.presence_joint
			.nullable()
			.optional(),
	}),
});

export type Porte = z.infer<typeof Porte>;

export const Enveloppe = common.Enveloppe.extend({
	mur_collection: z.array(Mur),
	plancher_bas_collection: z.array(PlancherBas),
	plancher_haut_collection: z.array(PlancherHaut),
	baie_vitree_collection: z.array(BaieVitree),
	porte_collection: z.array(Porte),
});

export type Enveloppe = z.infer<typeof Enveloppe>;

/** Besoins et consommations de froid strictement positifs (nuls autorisés en v2.6). */
export const Climatisation = common.Climatisation.extend({
	donnee_intermediaire: common.Climatisation.shape.donnee_intermediaire.extend({
		besoin_fr: z.number().gt(0),
		conso_fr: z.number().gt(0),
		conso_fr_depensier: z.number().gt(0),
	}),
});

export type Climatisation = z.infer<typeof Climatisation>;

// `rdim` : optionnel en v2.2

export const InstallationEcs = common.InstallationEcs.extend({
	donnee_entree: common.InstallationEcs.shape.donnee_entree.extend({
		rdim: common.InstallationEcs.shape.donnee_entree.shape.rdim
			.nullable()
			.optional(),
	}),
});

export type InstallationEcs = z.infer<typeof InstallationEcs>;

export const InstallationChauffage = common.InstallationChauffage.extend({
	donnee_entree: common.InstallationChauffage.shape.donnee_entree.extend({
		rdim: common.InstallationChauffage.shape.donnee_entree.shape.rdim
			.nullable()
			.optional(),
	}),
});

export type InstallationChauffage = z.infer<typeof InstallationChauffage>;

export const Logement = common.Logement.extend({
	enveloppe: Enveloppe,
	climatisation_collection: z.array(Climatisation),
	installation_ecs_collection: z.array(InstallationEcs),
	installation_chauffage_collection: z.array(InstallationChauffage),
});

export type Logement = z.infer<typeof Logement>;

export const LogementVisite = common.LogementVisite.extend({
	surface_habitable_logement:
		common.LogementVisite.shape.surface_habitable_logement
			.nullable()
			.optional(),
});

export type LogementVisite = z.infer<typeof LogementVisite>;

export const DPEBase = common.DPEBase.extend({
	administratif: Administratif,
});

export type DPEBase = z.infer<typeof DPEBase>;

export const DPELogement = common.DPELogement.extend({
	administratif: Administratif,
	logement: Logement,
});

export type DPELogement = z.infer<typeof DPELogement>;

export const DPEImmeuble = common.DPEImmeuble.extend({
	administratif: Administratif,
	logement: Logement,
	dpe_immeuble: z.object({
		logement_visite_collection: z.array(LogementVisite),
	}),
});

export type DPEImmeuble = z.infer<typeof DPEImmeuble>;

export const DPE = z.union([DPELogement, DPEImmeuble]);

export type DPE = z.infer<typeof DPE>;
