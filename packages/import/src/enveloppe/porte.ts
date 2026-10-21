import { enveloppe } from "@open-dpe-logement/schemas";
import { mapPosition as mapPositionParoi } from "./paroi/position.js";
import type { Input, Porte } from "./types.js";
import { findReference, resolveId } from "../common.js";

type Props = {
	paroi: Porte;
	input: Input;
	espaces_tampons_solarises: Array<enveloppe.localNonChauffe.LocalNonChauffe>;
};

export function mapPorte(props: Props): enveloppe.porte.Porte {
	return {
		id: resolveId(props.paroi.donnee_entree.reference),
		description: props.paroi.donnee_entree.description ?? "Non renseigné",
		isolation: mapIsolation(props),
		materiau: mapMateriau(props),
		annee_installation: null,
		u: props.paroi.donnee_entree.uporte_saisi || null,
		position: mapPosition(props),
		menuiserie: mapMenuiserie(props),
		vitrage: mapVitrage(props),
	};
}

function mapPosition(props: Props): enveloppe.porte.Position {
	return {
		...mapPositionParoi(props),
		paroi_id: mapParoiId(props),
		type_pose: mapTypePose(props),
		sas: props.paroi.donnee_entree.enum_type_porte_id === "14",
	};
}

function mapParoiId(props: Props): enveloppe.porte.Position["paroi_id"] {
	const { paroi, input } = props;

	if (!paroi.donnee_entree.reference_paroi) return null;

	const collection = [
		...input.logement.enveloppe.mur_collection,
		...input.logement.enveloppe.plancher_bas_collection,
		...input.logement.enveloppe.plancher_haut_collection,
	];

	const references = collection.map((item) => item.donnee_entree.reference);

	const match = findReference(paroi.donnee_entree.reference_paroi, references);
	return match ? resolveId(match) : null;
}

function mapTypePose(props: Props): enveloppe.common.TypePose {
	switch (props.paroi.donnee_entree.enum_type_pose_id) {
		case "1":
			return enveloppe.common.TypePose.enum.nu_exterieur;
		case "2":
		case "4": // Incohérence -> valeur par défaut
			return enveloppe.common.TypePose.enum.nu_interieur;
		case "3":
			return enveloppe.common.TypePose.enum.tunnel;
	}
}

function mapVitrage(props: Props): enveloppe.porte.Vitrage | null {
	const surface = mapSurfaceVitrage(props);
	return surface ? { surface, type: mapType(props) } : null;
}

function mapType(props: Props): enveloppe.porte.TypeVitrage | null {
	switch (props.paroi.donnee_entree.enum_type_porte_id) {
		case "2":
		case "3":
		case "6":
		case "7":
		case "10":
		case "11":
			return enveloppe.porte.TypeVitrage.enum.simple_vitrage;
		case "4":
		case "8":
		case "12":
		case "15":
			return enveloppe.porte.TypeVitrage.enum.double_vitrage;
		default:
			return null;
	}
}

function mapSurfaceVitrage(props: Props): number {
	const { paroi } = props;
	const { surface } = mapPosition(props);
	switch (paroi.donnee_entree.enum_type_porte_id) {
		case "2":
		case "6":
		case "10":
			return 0.15 * surface;
		case "3":
		case "7":
		case "11":
			return 0.45 * surface;
		case "4":
		case "8":
		case "12":
		case "15":
			return 0.3 * surface;
		default:
			return 0;
	}
}

function mapMenuiserie(props: Props): enveloppe.porte.Menuiserie {
	const { paroi } = props;
	return {
		largeur_dormant: paroi.donnee_entree.largeur_dormant
			? paroi.donnee_entree.largeur_dormant * 10
			: null,
		joint:
			"presence_joint" in paroi.donnee_entree
				? (paroi.donnee_entree.presence_joint ?? null)
				: null,
		retour_isolation: paroi.donnee_entree.presence_retour_isolation ?? null,
	};
}

function mapMateriau(props: Props): enveloppe.porte.MateriauPorte | null {
	switch (props.paroi.donnee_entree.enum_type_porte_id) {
		case "1":
		case "2":
		case "3":
		case "4":
			return enveloppe.porte.MateriauPorte.enum.bois;
		case "5":
		case "6":
		case "7":
		case "8":
			return enveloppe.porte.MateriauPorte.enum.pvc;
		case "9":
		case "10":
		case "11":
		case "12":
			return enveloppe.porte.MateriauPorte.enum.metal;
		default:
			return null;
	}
}

function mapIsolation(props: Props): boolean | null {
	switch (props.paroi.donnee_entree.enum_type_porte_id) {
		case "13":
		case "15":
			return true;
		default:
			return false;
	}
}
