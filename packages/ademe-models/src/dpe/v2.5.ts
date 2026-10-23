import * as z from "zod";
import * as common from "../common/types.dpe.js";

export * from "../common/types.dpe.js";

/**
 * DPEv2.5 - TypeScript definitions
 * Source : DPEv2.5.xsd
 *
 * Dérivé de la projection DPE du modèle commun (DPE v2.6).
 *
 * {@linkcode Climatisation}
 * {@linkcode Logement}
 * {@linkcode DPEBase}
 * {@linkcode DPELogement}
 * {@linkcode DPEImmeuble}
 * {@linkcode DPE}
 */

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

export const DPELogement = common.DPELogement.extend({
	logement: Logement,
});

export type DPELogement = z.infer<typeof DPELogement>;

export const DPEImmeuble = common.DPEImmeuble.extend({
	logement: Logement,
});

export type DPEImmeuble = z.infer<typeof DPEImmeuble>;

export const DPE = z.union([DPELogement, DPEImmeuble]);

export type DPE = z.infer<typeof DPE>;
