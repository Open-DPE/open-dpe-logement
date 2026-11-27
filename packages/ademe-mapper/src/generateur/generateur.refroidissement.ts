import type { Context, Climatisation } from "../context.js";
import { createReference } from "../utils.js";

import {
	type GenerateurRefroidissementDto,
	type ClimatiseurDto,
	EnergieGenerateur,
	TypeGenerateurRefroidissement,
} from "@open-dpe-logement/schemas/generateur";

type Input = { value: Climatisation; ctx: Context };

/**
 * Référence unique du générateur utilisée pour assurer le lien avec les systèmes de refroidissement associés
 */
export const mapReferenceGenerateur = ({ value }: Input): string =>
	createReference(
		"generateur",
		"refroidissement",
		value.index,
		value.donnee_entree.reference,
	);

export const mapGenerateurRefroidissement = ({
	value,
	ctx,
}: Input): GenerateurRefroidissementDto => {
	const base = {
		reference: mapReferenceGenerateur({ value, ctx }),
		description: value.donnee_entree.description ?? "Non renseigné",
		annee_installation: mapAnneeInstallation({ value, ctx }),
		position: {
			generateur_collectif: false,
			generateur_multi_batiment: false,
			position_volume_chauffe: true,
		},
	};

	const type = mapType(value);

	switch (type) {
		case TypeGenerateurRefroidissement.pac_air_air:
			return {
				...base,
				type,
				energie: EnergieGenerateur.electricite,
				signaletique: { pn: null, seer: mapSeer(value), scop: null },
			};

		case TypeGenerateurRefroidissement.pac_air_eau:
		case TypeGenerateurRefroidissement.pac_eau_eau:
		case TypeGenerateurRefroidissement.pac_eau_glycolee_eau:
		case TypeGenerateurRefroidissement.pac_geothermique:
			return {
				...base,
				type,
				energie: EnergieGenerateur.electricite,
				bienergie: null,
				stockage: null,
				signaletique: { pn: null, seer: mapSeer(value), scop: null, cop: null },
			};

		case TypeGenerateurRefroidissement.climatiseur:
			return {
				...base,
				type,
				energie: mapEnergieClimatiseur(value),
				signaletique: { pn: null, seer: mapSeer(value) },
			};

		case TypeGenerateurRefroidissement.reseau_urbain:
			return {
				...base,
				type,
				energie: EnergieGenerateur.reseau_urbain,
				stockage: null,
				position: {
					generateur_collectif: true,
					generateur_multi_batiment: true,
					position_volume_chauffe: false,
					reseau_urbain_id: null,
				},
			};
	}
};

/**
 * @todo: Vérifier la correspondance `20` (autre système thermodynamique électrique)
 * @todo: Vérifier la correspondance `21` (autre système thermodynamique gaz)
 */
const mapType = (value: Climatisation): TypeGenerateurRefroidissement => {
	switch (value.donnee_entree.enum_type_generateur_fr_id) {
		case "1":
		case "2":
		case "3":
			return TypeGenerateurRefroidissement.pac_air_air;
		case "4":
		case "5":
		case "6":
		case "7":
			return TypeGenerateurRefroidissement.pac_air_eau;
		case "8":
		case "9":
		case "10":
		case "11":
			return TypeGenerateurRefroidissement.pac_eau_eau;
		case "12":
		case "13":
		case "14":
		case "15":
			return TypeGenerateurRefroidissement.pac_eau_glycolee_eau;
		case "16":
		case "17":
		case "18":
		case "19":
			return TypeGenerateurRefroidissement.pac_geothermique;
		case "20":
		case "21":
			return TypeGenerateurRefroidissement.pac_air_air;
		case "22":
			return TypeGenerateurRefroidissement.climatiseur;
		case "23":
			return TypeGenerateurRefroidissement.reseau_urbain;
	}
};

const mapEnergieClimatiseur = (
	value: Climatisation,
): ClimatiseurDto["energie"] => {
	switch (value.donnee_entree.enum_type_energie_id) {
		case "1":
		case "12":
			return EnergieGenerateur.electricite;
		case "2":
			return EnergieGenerateur.gaz_naturel;
		case "9":
		case "10":
		case "13":
			return EnergieGenerateur.gpl;
	}
	switch (value.donnee_entree.enum_type_generateur_fr_id) {
		case "21":
			return EnergieGenerateur.gaz_naturel;
		default:
			return EnergieGenerateur.electricite;
	}
};

/**
 * Les énumérations `enum_type_generateur_ch_id` correspondant à une période
 * d'installation "Avant xxx" sont ignorées.
 */
const mapAnneeInstallation = ({ value, ctx }: Input): number | null => {
	const { annee_construction } = ctx;
	switch (value.donnee_entree.enum_periode_installation_fr_id) {
		case "1":
			return Math.max(annee_construction, 2007);
		case "2":
			return Math.max(annee_construction, 2014);
		case "3":
			return Math.max(annee_construction, 2016);
		default:
			return null;
	}
};

const mapSeer = (value: Climatisation): number | null => {
	switch (value.donnee_entree.enum_methode_saisie_carac_sys_id) {
		case "6":
		case "8":
			return value.donnee_intermediaire.eer
				? value.donnee_intermediaire.eer / 0.95
				: null;
		default:
			return null;
	}
};
