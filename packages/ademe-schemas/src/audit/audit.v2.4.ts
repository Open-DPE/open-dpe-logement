import * as z from "zod";
import * as common from "../common/common.js";
import * as enums from "../common/common.enums.js";
import * as source from "./audit.common.js";

/**
 * Audit énergétique v2.4
 * Source : audit_v2.4.xsd
 * 
 * Dérivé du modèle commun DPE-Audit (Audit v2.5).
 */
const version = enums.VersionAuditEnum.extract([
	enums.VersionAuditEnum.enum["2.4"],
]);

export const Administratif = source.Administratif.extend({
	enum_version_audit_id: version,
});

export type Administratif = z.infer<typeof Administratif>;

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

export const Audit = source.Audit.extend({
	administratif: Administratif,
	logement_collection: z.array(Logement).min(2),
	enum_version_audit_id: version,
});

export type Audit = z.infer<typeof Audit>;
