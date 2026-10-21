import { enveloppe } from "@open-dpe-logement/schemas";
import { createId } from "../common.js";
import type { BaieVitree } from "./types.js";

const enums = {
	type: enveloppe.masque.TypeMasque.enum,
	secteur: enveloppe.masque.SecteurMasque.enum,
};

export function mapMasques(props: BaieVitree): enveloppe.masque.Masque[] {
	return [
		mapMasqueProcheParoiLaterale(props),
		mapMasqueProcheFondBalconOuLoggias(props),
		mapMasqueProcheBalconOuAuvent(props),
		mapMasqueLointainHomogene(props),
		...mapMasquesLointainsNonHomogenes(props),
	].filter((masque) => masque !== null);
}

export function mapMasqueProcheParoiLaterale(
	props: BaieVitree,
): enveloppe.masque.MasqueProcheParoiLaterale | null {
	const value = {
		id: createId(),
		description: "Masque proche",
		hauteur: null,
		profondeur: null,
		secteur: null,
	};
	switch (props.donnee_entree.tv_coef_masque_proche_id) {
		case 17:
			return {
				...value,
				type: enums.type.paroi_laterale_sans_obstacle_au_sud,
			};
		case 18:
			return {
				...value,
				type: enums.type.paroi_laterale_avec_obstacle_au_sud,
			};
		default:
			return null;
	}
}

export function mapMasqueProcheFondBalconOuLoggias(
	props: BaieVitree,
): enveloppe.masque.MasqueProcheFondBalconOuLoggias | null {
	const value = {
		id: createId(),
		description: "Masque proche",
		type: enums.type.fond_balcon,
		hauteur: null,
		profondeur: null,
		secteur: null,
	};
	switch (props.donnee_entree.tv_coef_masque_proche_id) {
		case 1:
		case 5:
		case 9:
			return { ...value, profondeur: 0.5 };
		case 2:
		case 6:
		case 10:
			return { ...value, profondeur: 1.5 };
		case 3:
		case 7:
		case 11:
			return { ...value, profondeur: 2.5 };
		case 4:
		case 8:
		case 12:
			return { ...value, profondeur: 3.5 };
		default:
			return null;
	}
}

export function mapMasqueProcheBalconOuAuvent(
	props: BaieVitree,
): enveloppe.masque.MasqueProcheBalconOuAuvent | null {
	const value = {
		id: createId(),
		description: "Masque proche",
		type: enums.type.balcon_ou_auvent,
		hauteur: null,
		profondeur: null,
		secteur: null,
	};
	switch (props.donnee_entree.tv_coef_masque_proche_id) {
		case 13:
			return { ...value, profondeur: 0.5 };
		case 14:
			return { ...value, profondeur: 1.5 };
		case 15:
			return { ...value, profondeur: 2.5 };
		case 16:
			return { ...value, profondeur: 3.5 };
		default:
			return null;
	}
}

export function mapMasqueLointainHomogene(
	props: BaieVitree,
): enveloppe.masque.MasqueLointainHomogene | null {
	const value = {
		id: createId(),
		description: "Masque lointain homogène",
		type: enums.type.homogene,
		hauteur: null,
		profondeur: null,
		secteur: null,
	};

	switch (props.donnee_entree.tv_coef_masque_lointain_homogene_id) {
		case 1:
		case 5:
		case 9:
			return { ...value, hauteur: 7.5 };
		case 2:
		case 6:
		case 10:
			return { ...value, hauteur: 22.5 };
		case 3:
		case 7:
		case 11:
			return { ...value, hauteur: 45 };
		case 4:
		case 8:
		case 12:
			return { ...value, hauteur: 60 };
		default:
			return null;
	}
}

export function mapMasquesLointainsNonHomogenes(
	props: BaieVitree,
): enveloppe.masque.MasqueLointainNonHomogene[] {
	const masque_lointain_non_homogene_collection =
		props.donnee_entree.masque_lointain_non_homogene_collection || [];

	const value = {
		id: createId(),
		description: "Masque lointain non homogène",
		type: enums.type.non_homogene,
		hauteur: null,
		profondeur: null,
		secteur: null,
	};

	return masque_lointain_non_homogene_collection.map(
		({ tv_coef_masque_lointain_non_homogene_id }) => ({
			...value,
			hauteur: mapHauteurMasqueLointainNonHomogene(
				tv_coef_masque_lointain_non_homogene_id,
			),
			secteur: mapSecteurMasqueLointainNonHomogene(
				tv_coef_masque_lointain_non_homogene_id,
			),
		}),
	);
}

function mapHauteurMasqueLointainNonHomogene(
	tv_coef_masque_lointain_non_homogene_id: number,
): enveloppe.masque.MasqueLointainNonHomogene["hauteur"] {
	switch (tv_coef_masque_lointain_non_homogene_id) {
		case 1:
		case 5:
		case 9:
		case 13:
		case 17:
			return 7.5;
		case 2:
		case 6:
		case 10:
		case 14:
		case 18:
			return 22.5;
		case 3:
		case 7:
		case 11:
		case 15:
		case 19:
			return 45;
		case 4:
		case 8:
		case 12:
		case 16:
		case 20:
			return 75;
		default:
			return 75;
	}
}

function mapSecteurMasqueLointainNonHomogene(
	tv_coef_masque_lointain_non_homogene_id: number,
): enveloppe.masque.MasqueLointainNonHomogene["secteur"] {
	switch (tv_coef_masque_lointain_non_homogene_id) {
		case 1:
		case 2:
		case 3:
		case 4:
			return enums.secteur.lateral;
		case 5:
		case 6:
		case 7:
		case 8:
			return enums.secteur.central;
		case 9:
		case 10:
		case 11:
		case 12:
			return enums.secteur.lateral_sud;
		case 13:
		case 14:
		case 15:
		case 16:
			return enums.secteur.central_sud;
		case 17:
		case 18:
		case 19:
		case 20:
			return enums.secteur.lateral;
		default:
			return enums.secteur.lateral;
	}
}
