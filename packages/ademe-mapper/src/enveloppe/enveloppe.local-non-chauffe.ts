import { createReference } from "../utils.js";
import {
	type ParoiInput,
	mapReferenceParoi,
	mapMitoyennete,
} from "./enveloppe.paroi.js";

import { Mitoyennete } from "@open-dpe-logement/schemas/enveloppe/paroi";
import {
	type AutreLocalNonChauffeDto,
	TypeLocalNonChauffe,
} from "@open-dpe-logement/schemas/enveloppe/local-non-chauffe";

/**
 * Reconstitution d'un local non chauffé pour chaque paroi
 */
export const mapLocalNonChauffe = ({
	value,
	ctx,
	kind,
}: ParoiInput): AutreLocalNonChauffeDto | null => {
	const mitoyennete = mapMitoyennete({ value, ctx, kind });
	const surface_aue = value.donnee_entree.surface_aue ?? 0;
	const surface_aiu = value.donnee_entree.surface_aiu ?? 0;

	if (mitoyennete !== Mitoyennete.local_non_chauffe) return null;

	// Espaces tampons solarisés : modélisés à partir de `ets_collection`
	// (cf. enveloppe.espace-tampon-solarise.ts), pas reconstitués depuis la paroi.
	if (value.donnee_entree.enum_type_adjacence_id === "10") return null;

	const local: AutreLocalNonChauffeDto = {
		reference: mapReferenceParoi({ value, ctx, kind }),
		description: "Local non chauffé reconstitué",
		type: mapType(value),
		baies: [],
		parois: [],
	};

	const surface_paroi = surfaceParoi(value);

	if (surface_aue) {
		local.parois.push({
			reference: createReference("local-non-chauffe:paroi", 0),
			description: "Paroi reconstituée",
			isolation: mapIsolationParoi(value),
			position: {
				mitoyennete: Mitoyennete.exterieur,
				surface: surface_aue,
			},
		});
	}

	if (surface_paroi < surface_aiu) {
		local.parois.push({
			reference: createReference("local-non-chauffe:paroi", 1),
			description: "Paroi reconstituée",
			isolation: mapIsolationParoiAiu(value),
			position: {
				mitoyennete: Mitoyennete.local_residentiel,
				surface: surface_aiu - surface_paroi,
			},
		});
	}

	return local;
};

const mapType = (
	value: ParoiInput["value"],
): AutreLocalNonChauffeDto["type"] => {
	switch (value.donnee_entree.enum_type_adjacence_id) {
		case "8":
			return TypeLocalNonChauffe.garage;
		case "9":
			return TypeLocalNonChauffe.cellier;
		case "11":
			return TypeLocalNonChauffe.comble_fortement_ventile;
		case "12":
			return TypeLocalNonChauffe.comble_faiblement_ventile;
		case "13":
			return TypeLocalNonChauffe.comble_tres_faiblement_ventile;
		case "14":
			return TypeLocalNonChauffe.circulation_sans_ouverture_exterieure;
		case "15":
			return TypeLocalNonChauffe.circulation_avec_ouverture_exterieure;
		case "16":
			return TypeLocalNonChauffe.circulation_avec_bouche_ou_gaine_desenfumage_ouverte;
		case "17":
			return TypeLocalNonChauffe.hall_entree_avec_fermeture_automatique;
		case "18":
			return TypeLocalNonChauffe.hall_entree_sans_fermeture_automatique;
		case "19":
			return TypeLocalNonChauffe.garage_collectif;
		default:
			return TypeLocalNonChauffe.autres;
	}
};

const mapIsolationParoi = (value: ParoiInput["value"]): boolean | null => {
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

const mapIsolationParoiAiu = (value: ParoiInput["value"]): boolean | null => {
	switch (value.donnee_entree.enum_cfg_isolation_lnc_id) {
		case "2":
		case "3":
			return false;
		case "4":
		case "5":
			return true;
		default:
			return null;
	}
};

const surfaceParoi = (value: ParoiInput["value"]): number => {
	if ("surface_totale_baie" in value.donnee_entree)
		return value.donnee_entree.surface_totale_baie;

	if ("surface_porte" in value.donnee_entree)
		return value.donnee_entree.surface_porte;

	return value.donnee_entree.surface_paroi_opaque;
};
