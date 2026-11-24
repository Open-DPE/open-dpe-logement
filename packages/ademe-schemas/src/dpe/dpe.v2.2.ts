import * as z from "zod";
import * as enums from "../common/common.enums.js";
import * as source from "./dpe.common.js";
import * as common from "../common/common.js";

/**
 * DPE v2.2
 * Source : DPEv2.2.xsd
 *
 * Dérivé du modèle commun DPE-Audit (DPE v2.6).
 */
const version = enums.VersionDpeEnum.extract([
	enums.VersionDpeEnum.enum["2.2"],
]);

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
	numero_fiscal_local: common.NumeroFiscalLocalAncien,
	adresses: common.Geolocalisation.shape.adresses.extend({
		adresse_bien: Adresse,
		adresse_proprietaire_installation_commune: Adresse.nullable().optional(),
	}),
});

export type Geolocalisation = z.infer<typeof Geolocalisation>;

export const Administratif = source.Administratif.omit({
	// Introduit en v2.5
	horodatage_historisation: true,
}).extend({
	geolocalisation: Geolocalisation,
	enum_version_id: version,
});

export type Administratif = z.infer<typeof Administratif>;

// `paroi_lourde` : introduit en v2.4

export const Mur = source.Mur.extend({
	donnee_entree: source.Mur.shape.donnee_entree
		.omit({ paroi_lourde: true })
		.extend({
			// Retiré en v2.3
			paroi_ancienne: z.boolean().nullable().optional(),
			enduit_isolant_paroi_ancienne:
				source.Mur.shape.donnee_entree.shape.enduit_isolant_paroi_ancienne
					.nullable()
					.optional(),
		}),
});

export type Mur = z.infer<typeof Mur>;

export const PlancherBas = source.PlancherBas.extend({
	donnee_entree: source.PlancherBas.shape.donnee_entree.omit({
		paroi_lourde: true,
	}),
});

export type PlancherBas = z.infer<typeof PlancherBas>;

export const PlancherHaut = source.PlancherHaut.extend({
	donnee_entree: source.PlancherHaut.shape.donnee_entree.omit({
		paroi_lourde: true,
	}),
});

export type PlancherHaut = z.infer<typeof PlancherHaut>;

export const BaieVitree = source.BaieVitree.extend({
	donnee_entree: source.BaieVitree.shape.donnee_entree.extend({
		presence_joint: source.BaieVitree.shape.donnee_entree.shape.presence_joint
			.nullable()
			.optional(),
		presence_protection_solaire_hors_fermeture:
			source.BaieVitree.shape.donnee_entree.shape.presence_protection_solaire_hors_fermeture
				.nullable()
				.optional(),
	}),
});

export type BaieVitree = z.infer<typeof BaieVitree>;

export const Porte = source.Porte.extend({
	donnee_entree: source.Porte.shape.donnee_entree.extend({
		presence_joint: source.Porte.shape.donnee_entree.shape.presence_joint
			.nullable()
			.optional(),
	}),
});

export type Porte = z.infer<typeof Porte>;

export const Enveloppe = source.Enveloppe.extend({
	mur_collection: z.array(Mur),
	plancher_bas_collection: z.array(PlancherBas),
	plancher_haut_collection: z.array(PlancherHaut),
	baie_vitree_collection: z.array(BaieVitree),
	porte_collection: z.array(Porte),
});

export type Enveloppe = z.infer<typeof Enveloppe>;

/** Besoins et consommations de froid strictement positifs (nuls autorisés en v2.6). */
export const Climatisation = source.Climatisation.extend({
	donnee_intermediaire: source.Climatisation.shape.donnee_intermediaire.extend({
		besoin_fr: z.number().gt(0),
		conso_fr: z.number().gt(0),
		conso_fr_depensier: z.number().gt(0),
	}),
});

export type Climatisation = z.infer<typeof Climatisation>;

// `rdim` : optionnel en v2.2

export const InstallationEcs = source.InstallationEcs.extend({
	donnee_entree: source.InstallationEcs.shape.donnee_entree.extend({
		rdim: source.InstallationEcs.shape.donnee_entree.shape.rdim
			.nullable()
			.optional(),
	}),
});

export type InstallationEcs = z.infer<typeof InstallationEcs>;

export const InstallationChauffage = source.InstallationChauffage.extend({
	donnee_entree: source.InstallationChauffage.shape.donnee_entree.extend({
		rdim: source.InstallationChauffage.shape.donnee_entree.shape.rdim
			.nullable()
			.optional(),
	}),
});

export type InstallationChauffage = z.infer<typeof InstallationChauffage>;

export const Logement = source.Logement.extend({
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

export const DPEImmeuble = source.DPEImmeuble.extend({
	logement_visite_collection: z.array(LogementVisite),
});

export type DPEImmeuble = z.infer<typeof DPEImmeuble>;

export const DPE = source.DPE.extend({
	administratif: Administratif,
	logement: Logement,
	enum_version_id: version,
	dpe_immeuble: DPEImmeuble.optional().nullable(),
});

export type DPE = z.infer<typeof DPE>;
