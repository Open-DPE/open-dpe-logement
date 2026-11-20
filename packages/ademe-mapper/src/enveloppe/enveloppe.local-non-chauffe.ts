import { enveloppe } from "@open-dpe-logement/schemas";
import { createReference } from "../utils.js";

import {
	type ParoiInput,
	mapReferenceParoi,
	mapMitoyennete,
} from "./enveloppe.paroi.js";

type Input = ParoiInput;

/**
 * Reconstitution d'un local non chauffé pour chaque paroi
 */
export const mapLocalNonChauffe = ({
	value,
	ctx,
	kind,
}: Input): enveloppe.localNonChauffe.AutreLocalNonChauffeSchema | null => {
	const mitoyennete = mapMitoyennete({ value, ctx, kind });
	const surface_aue = value.donnee_entree.surface_aue ?? 0;
	const surface_aiu = value.donnee_entree.surface_aiu ?? 0;

	if (mitoyennete !== enveloppe.paroi.enums.mitoyennete.local_non_chauffe)
		return null;

	// Espaces tampons solarisés : modélisés à partir de `ets_collection`
	// (cf. local-non-chauffe.ets.ts), pas reconstitués depuis la paroi.
	if (value.donnee_entree.enum_type_adjacence_id === "10") return null;

	const surface_paroi = surfaceParoi(value);
	const isolation = mapIsolationParoi(value);

	const local: enveloppe.localNonChauffe.AutreLocalNonChauffeSchema = {
		reference: mapReferenceParoi({ value, ctx, kind }),
		description: "Local non chauffé reconstitué",
		type: mapType(value),
		baies: [],
		parois: [],
	};

	if (surface_aue) {
		local.parois.push({
			reference: createReference("local-non-chauffe:paroi", 0),
			description: "Paroi reconstituée",
			isolation,
			position: {
				mitoyennete: enveloppe.paroi.enums.mitoyennete.exterieur,
				surface: surface_aue,
			},
		});
	}

	if (surface_paroi < surface_aiu) {
		local.parois.push({
			reference: createReference("local-non-chauffe:paroi", 1),
			description: "Paroi reconstituée",
			isolation,
			position: {
				mitoyennete: enveloppe.paroi.enums.mitoyennete.local_residentiel,
				surface: surface_aiu - surface_paroi,
			},
		});
	}

	return local;
};

const mapType = (
	value: Input["value"],
): enveloppe.localNonChauffe.AutreLocalNonChauffeSchema["type"] => {
	switch (value.donnee_entree.enum_type_adjacence_id) {
		case "8":
			return enveloppe.localNonChauffe.enums.type.garage;
		case "9":
			return enveloppe.localNonChauffe.enums.type.cellier;
		case "11":
			return enveloppe.localNonChauffe.enums.type.comble_fortement_ventile;
		case "12":
			return enveloppe.localNonChauffe.enums.type.comble_faiblement_ventile;
		case "13":
			return enveloppe.localNonChauffe.enums.type
				.comble_tres_faiblement_ventile;
		case "14":
			return enveloppe.localNonChauffe.enums.type
				.circulation_sans_ouverture_exterieure;
		case "15":
			return enveloppe.localNonChauffe.enums.type
				.circulation_avec_ouverture_exterieure;
		case "16":
			return enveloppe.localNonChauffe.enums.type
				.circulation_avec_bouche_ou_gaine_desenfumage_ouverte;
		case "17":
			return enveloppe.localNonChauffe.enums.type
				.hall_entree_avec_fermeture_automatique;
		case "18":
			return enveloppe.localNonChauffe.enums.type
				.hall_entree_sans_fermeture_automatique;
		case "19":
			return enveloppe.localNonChauffe.enums.type.garage_collectif;
		default:
			return enveloppe.localNonChauffe.enums.type.autres;
	}
};

const mapIsolationParoi = (value: Input["value"]): boolean | null => {
	switch (value.donnee_entree.enum_cfg_isolation_lnc_id) {
		case "2":
		case "4":
			return false;
		case "3":
		case "5":
			return true;
		default:
			return null;
	}
};

const surfaceParoi = (value: Input["value"]): number => {
	if ("surface_totale_baie" in value.donnee_entree)
		return value.donnee_entree.surface_totale_baie;

	if ("surface_porte" in value.donnee_entree)
		return value.donnee_entree.surface_porte;

	return value.donnee_entree.surface_paroi_opaque;
};
