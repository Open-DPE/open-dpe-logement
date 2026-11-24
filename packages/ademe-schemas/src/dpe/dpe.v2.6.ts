import * as z from "zod";
import * as enums from "../common/common.enums.js";
import * as source from "./dpe.common.js";

/**
 * DPE v2.6
 * Source : dpe_v2.6.xsd
 *
 * Dérivé du modèle commun DPE-Audit (DPE v2.6).
 */
const version = enums.VersionDpeEnum.extract([
	enums.VersionDpeEnum.enum["2.6"],
]);

export const Administratif = source.Administratif.extend({
	enum_version_id: version,
});

export type Administratif = z.infer<typeof Administratif>;

export const DPE = source.DPE.extend({
	administratif: Administratif,
	enum_version_id: version,
});

export type DPE = z.infer<typeof DPE>;
