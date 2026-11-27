import type {
	Context,
	GenerateurChauffage,
	InstallationChauffage,
	EmetteurChauffage,
} from "../context.js";

import { createReference } from "../utils.js";

import {
	isEmetteurNonRepertorie,
	mapTypeDistributionEmetteur,
} from "./chauffage.distribution.js";

import {
	isEmetteurReseau,
	mapReferenceEmetteur,
} from "./chauffage.emetteur.js";

import {
	isGenerateurHydraulique,
	supportsGenerateur,
	mapReferenceGenerateur,
} from "../generateur/generateur.chauffage.js";

import {
	type SystemeDto,
	type EmissionDto,
	TypeDistribution,
} from "@open-dpe-logement/schemas/chauffage/systeme";

import { TemperatureDistribution } from "@open-dpe-logement/schemas/chauffage/emetteur";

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
export const mapSysteme = ({ value, ctx }: Input): SystemeDto | null => {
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
		case TypeDistribution.hydraulique:
		case TypeDistribution.aeraulique:
			return { ...base, reseau: mapReseau(type_distribution, { value, ctx }) };
		case null:
			return { ...base, reseau: null };
	}
};

const mapReseau = (
	type_distribution: TypeDistribution,
	{ value, ctx }: Input,
): SystemeDto["reseau"] => {
	const base = {
		fluide_frigorigene: mapFluideFrigorigene({ value, ctx }),
		niveaux_desservis: mapNiveauxDesservis(ctx.installation),
		isolation: mapIsolation({ value, ctx }),
	};
	switch (type_distribution) {
		case TypeDistribution.hydraulique:
			return {
				...base,
				type_distribution,
				circulateur_externe: mapCirculateurExterne({ value, ctx }),
				temperature_distribution: mapTemperatureDistribution({ value, ctx }),
				emissions: mapEmissions({ value, ctx }),
			};
		case TypeDistribution.aeraulique:
			return { ...base, type_distribution };
	}
};

/**
 * Type de distribution déduit des émetteurs liés au générateur (`enum_type_emission_distribution_id`),
 * à défaut du générateur pour un émetteur non répertorié.
 * `null` en l'absence de réseau (émission directe).
 */
const mapTypeDistribution = ({
	value,
	ctx,
}: Input): TypeDistribution | null => {
	const emetteurs = fetchEmetteurs({ value, ctx });

	for (const emetteur of emetteurs) {
		const type = mapTypeDistributionEmetteur(emetteur);
		if (type) return type;
	}
	if (
		emetteurs.some(isEmetteurNonRepertorie) &&
		isGenerateurHydraulique({ value, ctx })
	)
		return TypeDistribution.hydraulique;

	return null;
};

const mapFluideFrigorigene = ({ value, ctx }: Input): boolean =>
	fetchEmetteurs({ value, ctx }).some(({ donnee_entree }) =>
		["42", "43", "44", "45"].includes(
			donnee_entree.enum_type_emission_distribution_id,
		),
	);

const mapCirculateurExterne = ({ ctx }: Input): boolean | null =>
	ctx.data.logement.sortie.ef_conso.conso_auxiliaire_distribution_ch === 0
		? false
		: null;

const mapTemperatureDistribution = ({
	value,
	ctx,
}: Input): TemperatureDistribution | null => {
	let values = fetchEmetteurs({ value, ctx })
		.map(({ donnee_entree }) => donnee_entree.enum_temp_distribution_ch_id)
		.filter((value) => value != null);

	values = Array.from(new Set(values));

	switch (true) {
		case values.includes("4"):
			return TemperatureDistribution.haute;
		case values.includes("3"):
			return TemperatureDistribution.moyenne;
		case values.includes("2"):
			return TemperatureDistribution.basse;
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

const mapEmissions = ({ value, ctx }: Input): EmissionDto[] =>
	fetchEmetteurs({ value, ctx })
		.filter((item) => isEmetteurReseau({ value: item, ctx }))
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
