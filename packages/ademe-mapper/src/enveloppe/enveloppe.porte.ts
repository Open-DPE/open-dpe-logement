import type { Context, Porte } from "../context.js";
import {
	mapPositionParoi,
	mapReferenceParoi,
	mapTypePoseParoi,
} from "./enveloppe.paroi.js";

import { TypeParoi } from "@open-dpe-logement/schemas/enveloppe/paroi";
import {
	type PorteDto,
	MateriauMenuiserie,
	TypeVitrage,
} from "@open-dpe-logement/schemas/enveloppe/porte";

type Input = { value: Porte; ctx: Context };

const kind = TypeParoi.porte;

export const mapPorte = ({ value, ctx }: Input): PorteDto => ({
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

const mapPosition = ({ value, ctx }: Input): PorteDto["position"] => ({
	...mapPositionParoi({ value, ctx, kind }),
	surface: value.donnee_entree.surface_porte,
	type_pose: mapTypePoseParoi(value),
	sas: value.donnee_entree.enum_type_porte_id === "14",
});

const mapVitrage = ({ value, ctx }: Input): PorteDto["vitrage"] => {
	const surface = mapSurfaceVitrage({ value, ctx });
	return surface ? { surface, type: mapType(value) } : null;
};

const mapType = (value: Porte): TypeVitrage | null => {
	switch (value.donnee_entree.enum_type_porte_id) {
		case "2":
		case "3":
		case "6":
		case "7":
		case "10":
			return TypeVitrage.simple_vitrage;
		case "4":
		case "8":
		case "11":
		case "12":
		case "15":
			return TypeVitrage.double_vitrage;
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

const mapMenuiserie = (value: Porte): PorteDto["menuiserie"] => ({
	largeur_dormant: value.donnee_entree.largeur_dormant
		? value.donnee_entree.largeur_dormant
		: null,
	joint:
		"presence_joint" in value.donnee_entree
			? (value.donnee_entree.presence_joint ?? null)
			: null,
	retour_isolation: value.donnee_entree.presence_retour_isolation ?? null,
});

const mapMateriau = (value: Porte): MateriauMenuiserie | null => {
	switch (value.donnee_entree.enum_type_porte_id) {
		case "1":
		case "2":
		case "3":
		case "4":
			return MateriauMenuiserie.bois;
		case "5":
		case "6":
		case "7":
		case "8":
			return MateriauMenuiserie.pvc;
		case "9":
		case "10":
		case "11":
		case "12":
			return MateriauMenuiserie.metal;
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
