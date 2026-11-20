import { enveloppe } from "@open-dpe-logement/schemas";
import type { Context, Ets } from "../context.js";
import { createReference } from "../utils.js";
import { mapBaie } from "./enveloppe.espace-tampon-solarise.baie.js";

type Input = { value: Ets; ctx: Context };

export const mapEts = ({
	value,
	ctx,
}: Input): enveloppe.localNonChauffe.EspaceTamponSolariseSchema => ({
	reference: mapReferenceEts({ value, ctx }),
	description: value.donnee_entree.description ?? "Non renseigné",
	type: enveloppe.localNonChauffe.enums.type.espace_tampon_solarise,
	parois: [],
	baies: ctx.ets_baie_collection(value).map((baie) =>
		mapBaie({
			value: baie,
			ctx: { ...ctx, ets: value },
		}),
	),
});

export const mapReferenceEts = ({ value }: Input): string =>
	createReference("ets", value.index, value.donnee_entree.reference);
