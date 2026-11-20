import { enveloppe } from "@open-dpe-logement/schemas";
import type { Context } from "../context.js";
import { createReference } from "../utils.js";

export const mapNiveau = (ctx: Context): enveloppe.niveau.NiveauSchema => ({
	reference: createReference("niveau", 0),
	description: "Niveau principal",
	surface:
		ctx.data.logement.caracteristique_generale.surface_habitable_immeuble ||
		ctx.data.logement.caracteristique_generale.surface_habitable_logement ||
		0,
	inertie_paroi_verticale: ctx.data.logement.enveloppe.inertie
		.inertie_paroi_verticale_lourd
		? enveloppe.paroi.enums.inertie.lourde
		: enveloppe.paroi.enums.inertie.legere,
	inertie_plancher_bas: ctx.data.logement.enveloppe.inertie
		.inertie_plancher_bas_lourd
		? enveloppe.paroi.enums.inertie.lourde
		: enveloppe.paroi.enums.inertie.legere,
	inertie_plancher_haut: ctx.data.logement.enveloppe.inertie
		.inertie_plancher_haut_lourd
		? enveloppe.paroi.enums.inertie.lourde
		: enveloppe.paroi.enums.inertie.legere,
});
