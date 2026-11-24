import * as z from "zod";
import * as common from "../common/common.js";
import * as enums from "../common/common.enums.js";
import * as source from "./audit.common.js";

/**
 * Audit énergétique v2.3
 * Source : audit_v2.3.xsd
 * 
 * Dérivé du modèle commun DPE-Audit (Audit v2.5).
 */
const version = enums.VersionAuditEnum.extract([
	enums.VersionAuditEnum.enum["2.3"],
]);

export const Administratif = source.Administratif.extend({
	enum_version_audit_id: version,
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

export const Audit = source.Audit.extend({
	administratif: Administratif,
	logement_collection: z.array(Logement).min(2),
	enum_version_audit_id: version,
});

export type Audit = z.infer<typeof Audit>;
