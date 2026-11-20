import { enveloppe } from "@open-dpe-logement/schemas";
import type { Context } from "../context.js";
import { mapBaies } from "./enveloppe.baie.js";
import { mapLocalNonChauffe } from "./enveloppe.local-non-chauffe.js";
import { mapEts } from "./enveloppe.espace-tampon-solarise.js";
import { mapMur } from "./enveloppe.mur.js";
import { mapNiveau } from "./enveloppe.niveau.js";
import { mapPlancherBas } from "./enveloppe.plancher-bas.js";
import { mapPlancherHaut } from "./enveloppe.plancher-haut.js";
import { mapPorte } from "./enveloppe.porte.js";
import { mapPontThermique } from "./enveloppe.pont-thermique.js";

export const mapEnveloppe = (ctx: Context): enveloppe.EnveloppeSchema => ({
	exposition_multiple: ctx
		.ventilation_collection()
		.some((item) => item.donnee_entree.plusieurs_facade_exposee),
	q4pa_conv: mapQ4paConv(ctx),
	brasseurs_air: ctx.data.logement.sortie.confort_ete?.brasseur_air ?? false,
	niveaux: [mapNiveau(ctx)],

	locaux_non_chauffes: [
		...ctx.ets_collection().map((value) => mapEts({ value, ctx })),
		...ctx
			.mur_collection()
			.map((value) => mapLocalNonChauffe({ kind: "mur", value, ctx })),
		...ctx
			.plancher_bas_collection()
			.map((value) => mapLocalNonChauffe({ kind: "plancher-bas", value, ctx })),
		...ctx
			.plancher_haut_collection()
			.map((value) =>
				mapLocalNonChauffe({ kind: "plancher-haut", value, ctx }),
			),
		...ctx
			.baie_vitree_collection()
			.map((value) => mapLocalNonChauffe({ kind: "baie", value, ctx })),
		...ctx
			.porte_collection()
			.map((value) => mapLocalNonChauffe({ kind: "porte", value, ctx })),
	].filter((item) => item !== null),

	murs: ctx.mur_collection().map((value) => mapMur({ value, ctx })),
	planchers_hauts: ctx
		.plancher_haut_collection()
		.map((value) => mapPlancherHaut({ value, ctx })),
	planchers_bas: ctx
		.plancher_bas_collection()
		.map((value) => mapPlancherBas({ value, ctx })),
	baies: ctx
		.baie_vitree_collection()
		.flatMap((value) => mapBaies({ value, ctx })),
	portes: ctx.porte_collection().map((value) => mapPorte({ value, ctx })),
	ponts_thermiques: ctx
		.pont_thermique_collection()
		.map((value) => mapPontThermique({ value, ctx })),
});

const mapQ4paConv = (ctx: Context): number | null => {
	for (const item of ctx.ventilation_collection()) {
		if (
			item.donnee_entree.q4pa_conv_saisi &&
			item.donnee_entree.q4pa_conv_saisi > 0
		) {
			return item.donnee_entree.q4pa_conv_saisi;
		}
	}
	return null;
};
