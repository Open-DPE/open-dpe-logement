import * as z from "zod";
import * as common from "../common/types.dpe.js";
import { VersionDpeEnum } from "../common/enums.js";

export * from "../common/types.dpe.js";

/**
 * DPEv2.3 - TypeScript definitions
 * Source : DPEv2.3.xsd
 *
 * Dérivé de la projection DPE du modèle commun (DPE v2.6).
 *
 * {@linkcode Geolocalisation}
 * {@linkcode Administratif}
 * {@linkcode Mur}
 * {@linkcode PlancherBas}
 * {@linkcode PlancherHaut}
 * {@linkcode Enveloppe}
 * {@linkcode Climatisation}
 * {@linkcode Logement}
 * {@linkcode DPEBase}
 * {@linkcode DPELogement}
 * {@linkcode DPEImmeuble}
 * {@linkcode DPE}
 */

export const Geolocalisation = common.Geolocalisation.omit({
	// Introduit en v2.4
	invar_logement: true,
});

export type Geolocalisation = z.infer<typeof Geolocalisation>;

export const Administratif = common.Administratif.omit({
	// Introduit en v2.5
	horodatage_historisation: true,
}).extend({
	geolocalisation: Geolocalisation,
	enum_version_id: VersionDpeEnum.exclude([
		VersionDpeEnum.enum["2.5"],
		VersionDpeEnum.enum["2.6"],
	]),
});

export type Administratif = z.infer<typeof Administratif>;

// `paroi_lourde` : introduit en v2.4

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

/** Besoins et consommations de froid strictement positifs (nuls autorisés en v2.6). */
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
});

export type DPEImmeuble = z.infer<typeof DPEImmeuble>;

export const DPE = z.union([DPELogement, DPEImmeuble]);

export type DPE = z.infer<typeof DPE>;
