import * as z from "zod";
import * as enums from "../common/common.enums.js";
import * as source from "./dpe.common.js";

/**
 * DPE v2.5
 * Source : DPEv2.5.xsd
 *
 * Dérivé du modèle commun DPE-Audit (DPE v2.6).
 */
const version = enums.VersionDpeEnum.extract([
	enums.VersionDpeEnum.enum["2.5"],
]);

export const Administratif = source.Administratif.extend({
	enum_version_id: version,
});

export type Administratif = z.infer<typeof Administratif>;

export const Climatisation = source.Climatisation.extend({
	donnee_intermediaire: source.Climatisation.shape.donnee_intermediaire.extend({
		besoin_fr: z.number().gt(0),
		conso_fr: z.number().gt(0),
		conso_fr_depensier: z.number().gt(0),
	}),
});

export type Climatisation = z.infer<typeof Climatisation>;

export const Logement = source.Logement.extend({
	climatisation_collection: z.array(Climatisation),
});

export type Logement = z.infer<typeof Logement>;

export const DPE = source.DPE.extend({
	administratif: Administratif,
	logement: Logement,
	enum_version_id: version,
});

export type DPE = z.infer<typeof DPE>;
