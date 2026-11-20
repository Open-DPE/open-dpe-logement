import { chauffage } from "@open-dpe-logement/schemas";

import type {
	Context,
	GenerateurChauffage,
	InstallationChauffage,
	EmetteurChauffage,
} from "../context.js";

import { createReference } from "../utils.js";

import {
	supportsEmetteur,
	mapReferenceEmetteur,
} from "./chauffage.emetteur.js";

import {
	supportsGenerateur,
	mapReferenceGenerateur,
} from "../generateur/generateur.chauffage.js";

type Input = {
	value: GenerateurChauffage;
	ctx: Context & {
		installation: InstallationChauffage;
		/** Émetteurs ADEME du groupe d'intermittence de l'installation mappée. */
		emetteurs: readonly EmetteurChauffage[];
		/** Index du groupe d'intermittence, `null` si l'installation n'est pas découpée. */
		groupe: number | null;
	};
};

/**
 * @see {supportsGenerateur}
 */
export const mapSysteme = ({
	value,
	ctx,
}: Input): chauffage.systeme.SystemeSchema | null => {
	if (!supportsGenerateur(value.donnee_entree.enum_type_generateur_ch_id))
		return null;

	const base = {
		reference: createReference(
			"systeme",
			ctx.installation.index,
			value.index,
			ctx.groupe,
		),
		description: value.donnee_entree.description ?? "Non renseigné",
		reference_generateur: mapReferenceGenerateur({ value, ctx }),
	};

	const type_distribution = mapTypeDistribution({ value, ctx });
	switch (type_distribution) {
		case chauffage.systeme.enums.typeDistribution.hydraulique:
		case chauffage.systeme.enums.typeDistribution.aeraulique:
			return { ...base, reseau: mapReseau(type_distribution, { value, ctx }) };
		case null:
			return { ...base, reseau: null };
	}
};

const mapReseau = (
	type_distribution: chauffage.systeme.TypeDistribution,
	{ value, ctx }: Input,
): chauffage.systeme.ReseauSchema => {
	const base = {
		fluide_frigorigene: mapFluideFrigorigene({ value, ctx }),
		niveaux_desservis: mapNiveauxDesservis(ctx.installation),
		isolation: mapIsolation({ value, ctx }),
	};
	switch (type_distribution) {
		case chauffage.systeme.enums.typeDistribution.hydraulique:
			return {
				...base,
				type_distribution,
				circulateur_externe: mapCirculateurExterne(ctx.installation),
				temperature_distribution: mapTemperatureDistribution({ value, ctx }),
				emissions: mapEmissions({ value, ctx }),
			};
		case chauffage.systeme.enums.typeDistribution.aeraulique:
			return { ...base, type_distribution };
	}
};

/**
 * Type de distribution déduit des émetteurs liés au générateur (`enum_type_emission_distribution_id`).
 * `null` en l'absence de réseau (émission directe).
 */
const mapTypeDistribution = ({
	value,
	ctx,
}: Input): chauffage.systeme.TypeDistribution | null => {
	for (const emetteur of fetchEmetteurs({ value, ctx })) {
		const type = mapTypeDistributionEmetteur(emetteur);
		if (type) return type;
	}
	return null;
};

/**
 * Type de distribution d'un émetteur ADEME. `null` pour une émission directe
 * (générateur et émetteur confondus : système divisé).
 */
export const mapTypeDistributionEmetteur = (
	value: EmetteurChauffage,
): chauffage.systeme.TypeDistribution | null => {
	switch (value.donnee_entree.enum_type_emission_distribution_id) {
		case "11":
		case "12":
		case "13":
		case "14":
		case "15":
		case "16":
		case "17":
		case "18":
		case "24":
		case "25":
		case "26":
		case "27":
		case "28":
		case "29":
		case "30":
		case "31":
		case "32":
		case "33":
		case "34":
		case "35":
		case "36":
		case "37":
		case "38":
		case "39":
		case "43":
		case "44":
		case "45":
		case "46":
		case "47":
		case "48":
		case "49":
			return chauffage.systeme.enums.typeDistribution.hydraulique;
		// Soufflage d'air chaud
		case "5":
		case "42":
			return chauffage.systeme.enums.typeDistribution.aeraulique;
		default:
			return null;
	}
};

const mapFluideFrigorigene = ({ value, ctx }: Input): boolean =>
	fetchEmetteurs({ value, ctx }).some(({ donnee_entree }) =>
		["42", "43", "44", "45"].includes(
			donnee_entree.enum_type_emission_distribution_id,
		),
	);

const mapCirculateurExterne = (val: InstallationChauffage): boolean =>
	["2", "3", "4"].includes(val.donnee_entree.enum_type_installation_id);

const mapTemperatureDistribution = ({
	value,
	ctx,
}: Input): chauffage.emetteur.TemperatureDistribution | null => {
	let values = fetchEmetteurs({ value, ctx })
		.map(({ donnee_entree }) => donnee_entree.enum_temp_distribution_ch_id)
		.filter((value) => value != null);

	values = Array.from(new Set(values));

	switch (true) {
		case values.includes("4"):
			return chauffage.emetteur.enums.temperatureDistribution.haute;
		case values.includes("3"):
			return chauffage.emetteur.enums.temperatureDistribution.moyenne;
		case values.includes("2"):
			return chauffage.emetteur.enums.temperatureDistribution.basse;
		default:
			return null;
	}
};

const mapNiveauxDesservis = (val: InstallationChauffage): number =>
	val.donnee_entree.nombre_niveau_installation_ch > 0
		? val.donnee_entree.nombre_niveau_installation_ch
		: 1;

const mapIsolation = ({ value, ctx }: Input): boolean | null => {
	for (const emetteur of fetchEmetteurs({ value, ctx })) {
		if (null != emetteur.donnee_entree.reseau_distribution_isole)
			return emetteur.donnee_entree.reseau_distribution_isole;
	}
	return null;
};

const mapEmissions = ({
	value,
	ctx,
}: Input): chauffage.systeme.EmissionSchema[] =>
	fetchEmetteurs({ value, ctx })
		.filter((item) =>
			supportsEmetteur(item.donnee_entree.enum_type_emission_distribution_id),
		)
		.map((item) => ({
			reference_emetteur: mapReferenceEmetteur({ value: item, ctx }),
		}));

/**
 * Émetteurs du groupe d'intermittence associés au générateur dans le XML
 * d'origine (même `enum_lien_generateur_emetteur_id`).
 */
const fetchEmetteurs = ({ value, ctx }: Input): EmetteurChauffage[] =>
	ctx.emetteurs.filter(
		(item) =>
			item.donnee_entree.enum_lien_generateur_emetteur_id ===
			value.donnee_entree.enum_lien_generateur_emetteur_id,
	);
