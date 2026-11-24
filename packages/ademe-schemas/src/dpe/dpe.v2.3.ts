import * as z from "zod";
import * as enums from "../common/common.enums.js";
import * as source from "./dpe.common.js";
import * as common from "../common/common.js";

/**
 * DPE v2.3
 * Source : DPEv2.3.xsd
 *
 * Dérivé du modèle commun DPE-Audit (DPE v2.6).
 */
const version = enums.VersionDpeEnum.extract([
	enums.VersionDpeEnum.enum["2.3"],
]);

export const Geolocalisation = common.Geolocalisation.omit({
	// Introduit en v2.4
	invar_logement: true,
}).extend({
	numero_fiscal_local: common.NumeroFiscalLocalAncien,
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
	donnee_entree: source.Mur.shape.donnee_entree.omit({ paroi_lourde: true }),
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

export const Enveloppe = source.Enveloppe.extend({
	mur_collection: z.array(Mur),
	plancher_bas_collection: z.array(PlancherBas),
	plancher_haut_collection: z.array(PlancherHaut),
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

export const Logement = source.Logement.extend({
	enveloppe: Enveloppe,
	climatisation_collection: z.array(Climatisation),
});

export type Logement = z.infer<typeof Logement>;

export const DPE = source.DPE.extend({
	administratif: Administratif,
	logement: Logement,
	enum_version_id: version,
});

export type DPE = z.infer<typeof DPE>;
