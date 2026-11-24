import * as z from "zod";
import * as enums from "../common/common.enums.js";

import {
	Administratif as _Administratif,
	Audit as _Audit,
} from "./audit.v2.1.js";

/**
 * Audit énergétique v2.2
 * Source : audit_v2.2.xsd
 * 
 * Dérivé de la version 2.1 (structure identique)
 */
const version = enums.VersionAuditEnum.extract([
	enums.VersionAuditEnum.enum["2.2"],
]);

export const Administratif = _Administratif.extend({
	enum_version_audit_id: version,
});

export type Administratif = z.infer<typeof Administratif>;

export const Audit = _Audit.extend({
	administratif: Administratif,
	enum_version_audit_id: version,
});

export type Audit = z.infer<typeof Audit>;
