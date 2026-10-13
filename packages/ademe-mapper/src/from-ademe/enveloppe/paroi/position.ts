import { enveloppe } from "@open-dpe-logement/models";
import type { Input, Paroi } from "../types.js";
import { resolveId } from "../../common.js";
import { MappingError } from "../../errors.js";

type Props = {
	paroi: Paroi;
	input: Input;
	espaces_tampons_solarises: Array<enveloppe.localNonChauffe.LocalNonChauffe>;
};

export function mapPosition(props: Props): enveloppe.common.Position {
	const { paroi } = props;
	const value: enveloppe.common.PositionBase = {
		surface: mapSurface(paroi),
		mitoyennete: mapMitoyennete(paroi),
		local_non_chauffe_id: mapLocalNonChauffeId(props),
	};

	if (!enveloppe.common.isPosition(value))
		throw new MappingError("position", paroi);

	return value;
}

export function mapSurface(props: Props["paroi"]): number {
	if ("surface_totale_baie" in props.donnee_entree)
		return props.donnee_entree.surface_totale_baie;

	if ("surface_porte" in props.donnee_entree)
		return props.donnee_entree.surface_porte;

	return props.donnee_entree.surface_paroi_opaque;
}

export function mapMitoyennete(
	props: Props["paroi"],
): enveloppe.common.Mitoyennete {
	switch (props.donnee_entree.enum_cfg_isolation_lnc_id) {
		case "1":
			return enveloppe.common.Mitoyennete.enum.local_non_accessible;
		default:
			break;
	}
	switch (props.donnee_entree.enum_type_adjacence_id) {
		case "1":
			return enveloppe.common.Mitoyennete.enum.exterieur;
		case "2":
		case "5":
			return enveloppe.common.Mitoyennete.enum.enterre;
		case "3":
			return enveloppe.common.Mitoyennete.enum.vide_sanitaire;
		case "4":
			return enveloppe.common.Mitoyennete.enum.local_non_residentiel;
		case "6":
			return enveloppe.common.Mitoyennete.enum.sous_sol_non_chauffe;
		case "7":
			return enveloppe.common.Mitoyennete.enum.local_non_accessible;
		case "20":
			return enveloppe.common.Mitoyennete.enum.local_non_residentiel;
		case "22":
			return enveloppe.common.Mitoyennete.enum.local_residentiel;
		default:
			return enveloppe.common.Mitoyennete.enum.local_non_chauffe;
	}
}

export function mapLocalNonChauffeId(
	props: Props,
): enveloppe.common.Position["local_non_chauffe_id"] {
	const { paroi, input } = props;

	// Absence de local non chauffé mitoyen
	if (
		mapMitoyennete(paroi) !==
		enveloppe.common.Mitoyennete.enum.local_non_chauffe
	)
		return null;

	// Cas des espaces tampons solarisés
	if (paroi.donnee_entree.enum_type_adjacence_id === "10") {
		const reference_lnc = paroi.donnee_entree.reference_lnc;

		if (reference_lnc) {
			for (const ets of input.logement.enveloppe.ets_collection) {
				if (reference_lnc === ets.donnee_entree.reference)
					return resolveId(reference_lnc);
			}
		}
		if (props.espaces_tampons_solarises.length === 1) {
			const ets = props.espaces_tampons_solarises[0];
			return ets ? ets.id : null;
		}
		// Référence absente ou non trouvée dans les ETS du logement
		throw new MappingError("reference_lnc", paroi);
	}

	// Autres locaux non chauffés
	return resolveId(paroi.donnee_entree.reference);
}
