import { enveloppe } from "@open-dpe-logement/schemas";
import type { Input, Paroi } from "../types.js";
import { resolveId } from "../../common.js";
import { MappingError } from "../../errors.js";
import { mapMitoyennete } from "./common.js";

type Props = {
	paroi: Paroi;
	input: Input;
	espaces_tampons_solarises: Array<enveloppe.localNonChauffe.LocalNonChauffe>;
};

export function mapPosition(props: Props): enveloppe.common.Position {
	const mitoyennete = mapMitoyennete(props);
	switch (mitoyennete) {
		case enveloppe.common.Mitoyennete.enum.local_non_chauffe:
			return {
				mitoyennete,
				surface: mapSurface(props),
				local_non_chauffe_id: mapLocalNonChauffeId(props),
			};
		default:
			return {
				mitoyennete,
				surface: mapSurface(props),
				local_non_chauffe_id: null,
			};
	}
}

function mapSurface(props: Props): number {
	if ("surface_totale_baie" in props.paroi.donnee_entree)
		return props.paroi.donnee_entree.surface_totale_baie;

	if ("surface_porte" in props.paroi.donnee_entree)
		return props.paroi.donnee_entree.surface_porte;

	return props.paroi.donnee_entree.surface_paroi_opaque;
}

function mapLocalNonChauffeId(props: Props): string {
	// Cas des espaces tampons solarisés
	if (props.paroi.donnee_entree.enum_type_adjacence_id === "10") {
		const reference_lnc = props.paroi.donnee_entree.reference_lnc;

		if (reference_lnc) {
			for (const ets of props.input.logement.enveloppe.ets_collection) {
				if (reference_lnc === ets.donnee_entree.reference)
					return resolveId(reference_lnc);
			}
		}
		if (props.espaces_tampons_solarises.length === 1) {
			const ets = props.espaces_tampons_solarises[0];
			if (ets) return ets.id;
		}
		// Espace tampon solarisé non identifiable (référence absente ou
		// inconnue, plusieurs ETS) : donnée source incompatible.
		throw new MappingError(
			["logement", "enveloppe", "ets_collection"],
			"Espace tampon solarisé référencé par la paroi introuvable",
		);
	}
	// Autres locaux non chauffés
	return resolveId(props.paroi.donnee_entree.reference);
}
