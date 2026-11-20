import { enveloppe } from "@open-dpe-logement/schemas";
import type { Context, Porte } from "../context.js";
import { mapPositionParoi, mapReferenceParoi } from "./enveloppe.paroi.js";

type Input = { value: Porte; ctx: Context };
type MapperInput = { value: Porte; ctx: Context };

const kind = "porte";

export const mapPorte = ({
	value,
	ctx,
}: Input): enveloppe.porte.PorteSchema => ({
	reference: mapReferenceParoi({ value, ctx, kind }),
	description: value.donnee_entree.description ?? "Non renseigné",
	isolation: mapIsolation(value),
	materiau: mapMateriau(value),
	annee_installation: null,
	u: value.donnee_entree.uporte_saisi || null,
	position: mapPosition({ value, ctx }),
	menuiserie: mapMenuiserie(value),
	vitrage: mapVitrage({ value, ctx }),
});

const mapPosition = ({
	value,
	ctx,
}: Input): enveloppe.porte.PositionSchema => ({
	...mapPositionParoi({ value, ctx, kind }),
	surface: value.donnee_entree.surface_porte,
	type_pose: mapTypePose(value),
	sas: value.donnee_entree.enum_type_porte_id === "14",
});

const mapTypePose = (value: Porte): enveloppe.paroi.TypePose => {
	switch (value.donnee_entree.enum_type_pose_id) {
		case "1":
			return enveloppe.paroi.enums.typePose.nu_exterieur;
		case "2":
			return enveloppe.paroi.enums.typePose.nu_interieur;
		case "3":
			return enveloppe.paroi.enums.typePose.tunnel;
		default:
			return enveloppe.paroi.enums.typePose.nu_interieur;
	}
};

const mapVitrage = ({
	value,
	ctx,
}: Input): enveloppe.porte.VitrageSchema | null => {
	const surface = mapSurfaceVitrage({ value, ctx });
	return surface ? { surface, type: mapType(value) } : null;
};

const mapType = (value: Porte): enveloppe.porte.TypeVitrage | null => {
	switch (value.donnee_entree.enum_type_porte_id) {
		case "2":
		case "3":
		case "6":
		case "7":
		case "10":
			return enveloppe.porte.enums.typeVitrage.simple_vitrage;
		case "4":
		case "8":
		case "11":
		case "12":
		case "15":
			return enveloppe.porte.enums.typeVitrage.double_vitrage;
		default:
			return null;
	}
};

const mapSurfaceVitrage = ({ value, ctx }: Input): number => {
	const { surface } = mapPosition({ value, ctx });
	switch (value.donnee_entree.enum_type_porte_id) {
		case "2":
		case "6":
		case "11":
			return 0.15 * surface;
		case "3":
		case "7":
		case "12":
			return 0.45 * surface;
		case "4":
		case "8":
		case "10":
		case "15":
			return 0.3 * surface;
		default:
			return 0;
	}
};

const mapMenuiserie = (value: Porte): enveloppe.porte.MenuiserieSchema => ({
	largeur_dormant: value.donnee_entree.largeur_dormant
		? value.donnee_entree.largeur_dormant * 10
		: null,
	joint:
		"presence_joint" in value.donnee_entree
			? (value.donnee_entree.presence_joint ?? null)
			: null,
	retour_isolation: value.donnee_entree.presence_retour_isolation ?? null,
});

const mapMateriau = (
	value: Porte,
): enveloppe.porte.MateriauMenuiserie | null => {
	switch (value.donnee_entree.enum_type_porte_id) {
		case "1":
		case "2":
		case "3":
		case "4":
			return enveloppe.porte.enums.materiauMenuiserie.bois;
		case "5":
		case "6":
		case "7":
		case "8":
			return enveloppe.porte.enums.materiauMenuiserie.pvc;
		case "9":
		case "10":
		case "11":
		case "12":
			return enveloppe.porte.enums.materiauMenuiserie.metal;
		default:
			return null;
	}
};

const mapIsolation = (value: Porte): boolean | null => {
	switch (value.donnee_entree.enum_type_porte_id) {
		case "13":
		case "15":
			return true;
		case "14":
		case "16":
			return null;
		default:
			return false;
	}
};
