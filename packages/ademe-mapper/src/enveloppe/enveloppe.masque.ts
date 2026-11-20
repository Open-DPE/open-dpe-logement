import { enveloppe } from "@open-dpe-logement/schemas";
import { createReference } from "../utils.js";
import type {
	Context,
	BaieVitree,
	MasqueLointainNonHomogene,
} from "../context.js";

type MapperInput = { value: BaieVitree; ctx: Context };

export const mapMasques = ({
	value,
	ctx,
}: MapperInput): enveloppe.masque.MasqueSchema[] =>
	[
		mapMasqueProcheParoiLaterale(value),
		mapMasqueProcheFondBalconOuLoggias(value),
		mapMasqueProcheBalconOuAuvent(value),
		mapMasqueLointainHomogene(value),
		...mapMasquesLointainsNonHomogenes({ value, ctx }),
	].filter((masque) => masque !== null);

const mapMasqueProcheParoiLaterale = (
	value: BaieVitree,
): enveloppe.masque.MasqueProcheParoiLateraleSchema | null => {
	const reference = createReference("masque-proche", value.index);
	const description = "Paroi latérale";
	switch (value.donnee_entree.tv_coef_masque_proche_id) {
		case 17:
			return {
				reference,
				description,
				type: enveloppe.masque.enums.type.paroi_laterale_sans_obstacle_au_sud,
			};
		case 18:
			return {
				reference,
				description,
				type: enveloppe.masque.enums.type.paroi_laterale_avec_obstacle_au_sud,
			};
		default:
			return null;
	}
};

const mapMasqueProcheFondBalconOuLoggias = (
	value: BaieVitree,
): enveloppe.masque.MasqueProcheFondBalconOuLoggiasSchema | null => {
	const base = {
		reference: createReference("masque-proche", value.index),
		description: "Masque proche en fond de balcon ou de loggias",
		type: enveloppe.masque.enums.type.fond_balcon,
		profondeur: null,
	};
	switch (value.donnee_entree.tv_coef_masque_proche_id) {
		case 1:
		case 5:
		case 9:
			return { ...base, profondeur: 0.5 };
		case 2:
		case 6:
		case 10:
			return { ...base, profondeur: 1.5 };
		case 3:
		case 7:
		case 11:
			return { ...base, profondeur: 2.5 };
		case 4:
		case 8:
		case 12:
			return { ...base, profondeur: 3.5 };
		default:
			return null;
	}
};

const mapMasqueProcheBalconOuAuvent = (
	value: BaieVitree,
): enveloppe.masque.MasqueProcheBalconOuAuventSchema | null => {
	const base = {
		reference: createReference("masque-proche", value.index),
		description: "Balcon ou auvent",
		type: enveloppe.masque.enums.type.balcon_ou_auvent,
		profondeur: null,
	};
	switch (value.donnee_entree.tv_coef_masque_proche_id) {
		case 13:
			return { ...base, profondeur: 0.5 };
		case 14:
			return { ...base, profondeur: 1.5 };
		case 15:
			return { ...base, profondeur: 2.5 };
		case 16:
			return { ...base, profondeur: 3.5 };
		default:
			return null;
	}
};

const mapMasqueLointainHomogene = (
	value: BaieVitree,
): enveloppe.masque.MasqueLointainHomogeneSchema | null => {
	const base = {
		reference: createReference("masque-lointain-homogene", value.index),
		description: "Masque lointain homogène",
		type: enveloppe.masque.enums.type.homogene,
		hauteur: null,
	};

	switch (value.donnee_entree.tv_coef_masque_lointain_homogene_id) {
		case 1:
		case 5:
		case 9:
			return { ...base, hauteur: 7.5 };
		case 2:
		case 6:
		case 10:
			return { ...base, hauteur: 22.5 };
		case 3:
		case 7:
		case 11:
			return { ...base, hauteur: 45 };
		case 4:
		case 8:
		case 12:
			return { ...base, hauteur: 60 };
		default:
			return null;
	}
};

const mapMasquesLointainsNonHomogenes = ({
	value,
	ctx,
}: MapperInput): enveloppe.masque.MasqueLointainNonHomogeneSchema[] =>
	ctx.masque_lointain_non_homogene_collection(value).map((masque) => ({
		reference: createReference(
			"masque-lointain-non-homogene",
			value.index,
			masque.index,
		),
		description: "Masque lointain non homogène",
		type: enveloppe.masque.enums.type.non_homogene,
		hauteur: mapHauteur(masque),
		secteur: mapSecteur(masque),
	}));

const mapHauteur = (value: MasqueLointainNonHomogene): number => {
	switch (value.tv_coef_masque_lointain_non_homogene_id) {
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
};

const mapSecteur = (
	value: MasqueLointainNonHomogene,
): enveloppe.masque.SecteurOrientation => {
	switch (value.tv_coef_masque_lointain_non_homogene_id) {
		case 1:
		case 2:
		case 3:
		case 4:
			return enveloppe.masque.enums.secteur.lateral;
		case 5:
		case 6:
		case 7:
		case 8:
			return enveloppe.masque.enums.secteur.central;
		case 9:
		case 10:
		case 11:
		case 12:
			return enveloppe.masque.enums.secteur.lateral_sud;
		case 13:
		case 14:
		case 15:
		case 16:
			return enveloppe.masque.enums.secteur.central_sud;
		case 17:
		case 18:
		case 19:
		case 20:
			return enveloppe.masque.enums.secteur.lateral;
		default:
			return enveloppe.masque.enums.secteur.lateral;
	}
};
