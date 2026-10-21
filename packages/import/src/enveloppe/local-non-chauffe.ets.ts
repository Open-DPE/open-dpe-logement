import { enveloppe } from "@open-dpe-logement/schemas";
import { mapBaie } from "./local-non-chauffe/baie.js";
import { resolveId } from "../common.js";
import type { Input, Ets } from "./types.js";

type Props = {
	input: Input;
	ets: Ets;
};

export function mapEspaceTamponSolarise(
	props: Props,
): enveloppe.localNonChauffe.EspaceTamponSolarise {
	const { ets } = props;
	return {
		id: resolveId(ets.donnee_entree.reference),
		description: ets.donnee_entree.description ?? "Non renseigné",
		type: enveloppe.localNonChauffe.TypeLocalNonChauffe.enum
			.espace_tampon_solarise,
		parois: [],
		baies: ets.baie_ets_collection.map((baie) => mapBaie({ baie, ets })),
	};
}
