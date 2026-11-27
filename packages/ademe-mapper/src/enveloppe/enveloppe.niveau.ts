import type { Context } from "../context.js";
import { createReference } from "../utils.js";

import { Inertie } from "@open-dpe-logement/schemas/enveloppe/paroi";
import type { NiveauDto } from "@open-dpe-logement/schemas/enveloppe/niveau";

export const mapNiveau = (ctx: Context): NiveauDto => ({
	reference: createReference("niveau", 0),
	description: "Niveau principal",
	surface:
		ctx.data.logement.caracteristique_generale.surface_habitable_immeuble ||
		ctx.data.logement.caracteristique_generale.surface_habitable_logement ||
		0,
	inertie_paroi_verticale: ctx.data.logement.enveloppe.inertie
		.inertie_paroi_verticale_lourd
		? Inertie.lourde
		: Inertie.legere,
	inertie_plancher_bas: ctx.data.logement.enveloppe.inertie
		.inertie_plancher_bas_lourd
		? Inertie.lourde
		: Inertie.legere,
	inertie_plancher_haut: ctx.data.logement.enveloppe.inertie
		.inertie_plancher_haut_lourd
		? Inertie.lourde
		: Inertie.legere,
});
