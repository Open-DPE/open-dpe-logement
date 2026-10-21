import { enveloppe } from "@open-dpe-logement/models";
import { createId, resolveId } from "../common.js";
import type { Paroi } from "./types.js";
import { mapMitoyennete } from "./paroi/common.js";

type Props = {
	paroi: Paroi;
};

const enums = {
	type: enveloppe.localNonChauffe.TypeLocalNonChauffe.enum,
};

export function mapLocalNonChauffe(
	props: Props,
): enveloppe.localNonChauffe.LocalNonChauffeAutre | null {
	const { paroi } = props;

	const mitoyennete = mapMitoyennete(props);
	const surface_aue = surfaceAue(props);
	const surface_aiu = surfaceAiu(props);

	if (mitoyennete !== enveloppe.common.Mitoyennete.enum.local_non_chauffe)
		return null;

	// Espaces tampons solarisés : modélisés à partir de `ets_collection`
	// (cf. local-non-chauffe.ets.ts), pas reconstitués depuis la paroi.
	if (paroi.donnee_entree.enum_type_adjacence_id === "10") return null;

	const surface_paroi = surfaceParoi(props);
	const isolation = mapIsolation(props);

	const value: enveloppe.localNonChauffe.LocalNonChauffeAutre = {
		id: resolveId(paroi.donnee_entree.reference),
		description: "Local non chauffé reconstitué",
		type: mapType(props),
		baies: [],
		parois: [],
	};

	value.parois.push({
		id: createId(),
		description: "Paroi reconstituée",
		isolation,
		position: {
			mitoyennete: enveloppe.common.Mitoyennete.enum.exterieur,
			surface: surface_aue,
		},
	});

	if (surface_paroi < surface_aiu) {
		value.parois.push({
			id: createId(),
			description: "Paroi reconstituée",
			isolation,
			position: {
				mitoyennete: enveloppe.common.Mitoyennete.enum.local_residentiel,
				surface: surface_aiu - surface_paroi,
			},
		});
	}

	return value;
}

function mapType(
	props: Props,
): enveloppe.localNonChauffe.LocalNonChauffeAutre["type"] {
	switch (props.paroi.donnee_entree.enum_type_adjacence_id) {
		case "8":
			return enums.type.garage;
		case "9":
			return enums.type.cellier;
		case "11":
			return enums.type.comble_fortement_ventile;
		case "12":
			return enums.type.comble_faiblement_ventile;
		case "13":
			return enums.type.comble_tres_faiblement_ventile;
		case "14":
			return enums.type.circulation_sans_ouverture_exterieure;
		case "15":
			return enums.type.circulation_avec_ouverture_exterieure;
		case "16":
			return enums.type.circulation_avec_bouche_ou_gaine_desenfumage_ouverte;
		case "17":
			return enums.type.hall_entree_avec_fermeture_automatique;
		case "18":
			return enums.type.hall_entree_sans_fermeture_automatique;
		case "19":
			return enums.type.garage_collectif;
		default:
			return enums.type.autres;
	}
}

function mapIsolation(
	props: Props,
): enveloppe.localNonChauffe.paroi.Paroi["isolation"] {
	switch (props.paroi.donnee_entree.enum_cfg_isolation_lnc_id) {
		case "2":
		case "4":
			return false;
		case "3":
		case "5":
			return true;
		default:
			return null;
	}
}

function surfaceAue(props: Props): number {
	return props.paroi.donnee_entree.surface_aue ?? 0;
}

function surfaceAiu(props: Props): number {
	return props.paroi.donnee_entree.surface_aiu ?? 0;
}

function surfaceParoi(props: Props): number {
	if ("surface_totale_baie" in props.paroi.donnee_entree)
		return props.paroi.donnee_entree.surface_totale_baie;

	if ("surface_porte" in props.paroi.donnee_entree)
		return props.paroi.donnee_entree.surface_porte;

	return props.paroi.donnee_entree.surface_paroi_opaque;
}
