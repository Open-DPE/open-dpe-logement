import * as z from "zod";
import * as enums from "../common/common.enums.js";
import * as source from "./audit.common.js";

/**
 * Audit énergétique v2.5
 * Source : audit_v2.5.xsd
 * 
 * Dérivé du modèle commun DPE-Audit (Audit v2.5).
 */
const version = enums.VersionAuditEnum.extract([
	enums.VersionAuditEnum.enum["2.5"],
]);

export const Administratif = source.Administratif.extend({
	enum_version_audit_id: version,
});

export type Administratif = z.infer<typeof Administratif>;

export const Audit = source.Audit.extend({
	administratif: Administratif,
	enum_version_audit_id: version,
});

export type Audit = z.infer<typeof Audit>;
