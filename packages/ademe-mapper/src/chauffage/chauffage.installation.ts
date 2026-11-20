import { chauffage } from "@open-dpe-logement/schemas";

import type {
	Context,
	GenerateurChauffage,
	InstallationChauffage,
	EmetteurChauffage,
} from "../context.js";

import { createReference } from "../utils.js";
import { mapRobinetThermostatique } from "./chauffage.emetteur.js";
import * as systeme from "./chauffage.systeme.js";

type Input = { value: InstallationChauffage; ctx: Context };

type Intermittence = Pick<
	chauffage.installation.InstallationSchema,
	"regulation" | "programmation"
>;

/** Émetteurs ADEME partageant la même intermittence. */
type Groupe = { intermittence: Intermittence; emetteurs: EmetteurChauffage[] };

/**
 * Une installation ADEME est découpée en autant d'installations que
 * d'intermittences distinctes parmi ses émetteurs, l'appoint électrique de la
 * salle de bain étant traité séparément.
 */
export const mapInstallations = ({
	value,
	ctx,
}: Input): chauffage.installation.InstallationSchema[] => {
	const surfaceSdb = mapSurfaceSdb({ value, ctx });

	const installations = mapGroupes({
		value,
		ctx,
		keys: [value.index, value.donnee_entree.reference],
		description: value.donnee_entree.description ?? "Non renseigné",
		surface: value.donnee_entree.surface_chauffee - surfaceSdb,
		solaire_thermique: mapSolaireThermique(value),
		emetteurs: fetchEmetteurs({ value, ctx }),
		generateurs: fetchGenerateurs({ value, ctx }),
	});

	if (surfaceSdb)
		installations.push(
			...mapGroupes({
				value,
				ctx,
				keys: ["sdb", value.index, value.donnee_entree.reference],
				description: "Salle de bain",
				surface: surfaceSdb,
				solaire_thermique: null,
				emetteurs: fetchEmetteursSdb({ value, ctx }),
				generateurs: fetchGenerateursSdb({ value, ctx }),
			}),
		);

	return installations;
};

type GroupesInput = Input & {
	/** Clés de la référence de l'installation, avant l'index du groupe. */
	keys: (string | number | null | undefined)[];
	description: string;
	/** Surface à répartir entre les groupes. */
	surface: number;
	solaire_thermique: chauffage.installation.SolaireThermiqueSchema | null;
	emetteurs: EmetteurChauffage[];
	generateurs: GenerateurChauffage[];
};

/**
 * Une installation par groupe d'intermittence.
 *
 * - Surface : répartie au prorata des surfaces chauffées des émetteurs. La
 *   surface d'origine est conservée, quelle que soit la somme des surfaces
 *   des émetteurs.
 * - Systèmes : un générateur est associé aux groupes contenant un émetteur
 *   de même lien (`enum_lien_generateur_emetteur_id`), à défaut au premier
 *   groupe. Un générateur peut ainsi être référencé par plusieurs
 *   installations.
 * - Références : inchangées lorsque l'installation n'est pas découpée,
 *   suffixées de l'index du groupe sinon.
 */
const mapGroupes = ({
	value,
	ctx,
	keys,
	description,
	surface,
	solaire_thermique,
	emetteurs,
	generateurs,
}: GroupesInput): chauffage.installation.InstallationSchema[] => {
	const groupes = groupEmetteurs(emetteurs);
	const surfaces = mapSurfaces(groupes, surface);

	return groupes.map((groupe, index) => {
		const indexGroupe = groupes.length > 1 ? index : null;
		return {
			reference: createReference("installation", ...keys, indexGroupe),
			description,
			surface: surfaces[index]!,
			...groupe.intermittence,
			comptage_individuel: mapComptageIndividuel(groupe.emetteurs),
			solaire_thermique,
			systemes: generateurs
				.filter((generateur) =>
					isGenerateurDuGroupe(generateur, groupe, index, groupes),
				)
				.map((item) =>
					systeme.mapSysteme({
						value: item,
						ctx: {
							...ctx,
							installation: value,
							emetteurs: groupe.emetteurs,
							groupe: indexGroupe,
						},
					}),
				)
				.filter((systeme) => systeme !== null),
		};
	});
};

/**
 * Regroupe les émetteurs par intermittence, dans l'ordre d'apparition.
 * Une installation sans émetteur forme un groupe unique sans intermittence.
 *
 * Installation base + appoint : les émetteurs de l'appoint
 * (`enum_lien_generateur_emetteur_id` = 2) desservent les mêmes pièces que
 * ceux de la génération principale (surfaces chauffées identiques dans le
 * corpus). L'installation n'est pas découpée et seule l'intermittence de
 * l'appoint est retenue (méthode 3CL-DPE 2021, §8).
 */
const groupEmetteurs = (emetteurs: EmetteurChauffage[]): Groupe[] => {
	const appoints = emetteurs.filter(
		({ donnee_entree }) =>
			donnee_entree.enum_lien_generateur_emetteur_id === "2",
	);
	// Intermittence du premier émetteur d'appoint (une seule intermittence
	// d'appoint par installation dans le corpus).
	if (appoints.length > 0)
		return [{ intermittence: mapIntermittence(appoints[0]!), emetteurs }];

	if (emetteurs.length === 0)
		return [
			{
				intermittence: {
					regulation: chauffage.installation.enums.typeRegulation.absent,
					programmation: chauffage.installation.enums.typeProgrammation.absent,
				},
				emetteurs: [],
			},
		];

	const groupes = new Map<string, Groupe>();
	for (const emetteur of emetteurs) {
		const intermittence = mapIntermittence(emetteur);
		const key = `${intermittence.regulation}|${intermittence.programmation}`;
		const groupe = groupes.get(key);
		if (groupe) groupe.emetteurs.push(emetteur);
		else groupes.set(key, { intermittence, emetteurs: [emetteur] });
	}
	return [...groupes.values()];
};

/**
 * Surface de chaque groupe, au prorata des surfaces chauffées des émetteurs
 * (arrondie au centième). Répartition égale si aucune surface n'est
 * renseignée.
 */
const mapSurfaces = (groupes: Groupe[], surface: number): number[] => {
	if (groupes.length === 1) return [surface];

	const surfaces = groupes.map(({ emetteurs }) =>
		emetteurs.reduce(
			(acc, { donnee_entree }) => acc + donnee_entree.surface_chauffee,
			0,
		),
	);
	const total = surfaces.reduce((acc, item) => acc + item, 0);

	return surfaces.map((item) =>
		total > 0
			? Math.round((surface * item * 100) / total) / 100
			: Math.round((surface * 100) / groupes.length) / 100,
	);
};

const isGenerateurDuGroupe = (
	generateur: GenerateurChauffage,
	groupe: Groupe,
	index: number,
	groupes: Groupe[],
): boolean => {
	const lien = generateur.donnee_entree.enum_lien_generateur_emetteur_id;
	const hasLien = (g: Groupe) =>
		g.emetteurs.some(
			({ donnee_entree }) =>
				donnee_entree.enum_lien_generateur_emetteur_id === lien,
		);
	return hasLien(groupe) || (index === 0 && !groupes.some(hasLien));
};

/**
 * Intermittence d'un émetteur ADEME.
 *
 * | `enum_equipement_intermittence_id`   | `programmation`         | `regulation`              |
 * | ------------------------------------ | ----------------------- | ------------------------- |
 * | 1 absent                             | absent                  | régulation pièce par pièce |
 * | 2 central sans minimum               | central sans minimum    | régulation pièce par pièce |
 * | 3 central avec minimum               | central avec minimum    | régulation pièce par pièce |
 * | 4 par pièce avec minimum             | absent                  | sans détection            |
 * | 5 par pièce avec minimum + détection | absent                  | avec détection            |
 * | 6 central collectif                  | central avec minimum    | régulation pièce par pièce |
 * | 7 central collectif + détection      | central avec minimum    | avec détection            |
 *
 * La programmation centrale collective (ralenti de nuit) est un abaissement de
 * température : elle est assimilée à une programmation centrale avec minimum.
 *
 * @see {mapRegulationPieceParPiece}
 */
export const mapIntermittence = (value: EmetteurChauffage): Intermittence => {
	const { typeRegulation, typeProgrammation } = chauffage.installation.enums;

	switch (value.donnee_entree.enum_equipement_intermittence_id) {
		case "1":
			return {
				regulation: mapRegulationPieceParPiece(value),
				programmation: typeProgrammation.absent,
			};
		case "2":
			return {
				regulation: mapRegulationPieceParPiece(value),
				programmation: typeProgrammation.central_sans_minimum_temperature,
			};
		case "3":
		case "6":
			return {
				regulation: mapRegulationPieceParPiece(value),
				programmation: typeProgrammation.central_avec_minimum_temperature,
			};
		case "4":
			return {
				regulation: typeRegulation.sans_detection_presence,
				programmation: typeProgrammation.absent,
			};
		case "5":
			return {
				regulation: typeRegulation.avec_detection_presence,
				programmation: typeProgrammation.absent,
			};
		case "7":
			return {
				regulation: typeRegulation.avec_detection_presence,
				programmation: typeProgrammation.central_avec_minimum_temperature,
			};
	}
};

/**
 * Régulation pièce par pièce (`enum_type_regulation_id`) en l'absence
 * d'équipement d'intermittence par pièce.
 *
 * Une régulation zonale est nécessairement avec minimum de température :
 * elle n'est retenue que si elle n'est pas déjà portée par ailleurs.
 *
 * - Émission directe : la méthode 3CL ne distingue pas la régulation pièce par
 *   pièce des systèmes divisés (ligne unique du tableau I0).
 * - Robinets thermostatiques : la régulation pièce par pièce est portée par
 *   l'émetteur (`robinet_thermostatique`).
 */
const mapRegulationPieceParPiece = (
	value: EmetteurChauffage,
): chauffage.installation.TypeRegulation => {
	const { typeRegulation } = chauffage.installation.enums;
	if (value.donnee_entree.enum_type_regulation_id !== "2")
		return typeRegulation.absent;
	if (systeme.mapTypeDistributionEmetteur(value) === null)
		return typeRegulation.absent;
	if (mapRobinetThermostatique(value)) return typeRegulation.absent;
	return typeRegulation.sans_detection_presence;
};

const mapSurfaceSdb = ({ value, ctx }: Input): number => {
	const emetteurs = fetchEmetteursSdb({ value, ctx });
	if (emetteurs.length === 0) return 0;
	const max = 0.1 * value.donnee_entree.surface_chauffee;
	const surface = emetteurs.reduce(
		(acc, emetteur) => acc + emetteur.donnee_entree.surface_chauffee,
		0,
	);
	return surface ? Math.min(surface, max) : max;
};

const mapComptageIndividuel = (emetteurs: EmetteurChauffage[]): boolean =>
	emetteurs.some(({ donnee_entree }) =>
		[
			170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184,
			185, 186, 187, 188,
		].includes(donnee_entree.tv_intermittence_id),
	);

const mapSolaireThermique = (
	val: InstallationChauffage,
): chauffage.installation.SolaireThermiqueSchema | null => {
	switch (val.donnee_entree.enum_cfg_installation_ch_id) {
		case "2":
		case "7":
			return {
				usage: chauffage.installation.enums.usageSolaire.chauffage,
				annee_installation: null,
				fch: val.donnee_entree.fch_saisi || null,
			};

		default:
			return null;
	}
};

const fetchEmetteurs = ({ value, ctx }: Input): EmetteurChauffage[] =>
	ctx
		.emetteur_chauffage_collection(value)
		.filter(
			({ donnee_entree }) =>
				donnee_entree.enum_lien_generateur_emetteur_id !== "3",
		);

const fetchGenerateurs = ({ value, ctx }: Input): GenerateurChauffage[] =>
	ctx
		.generateur_chauffage_collection(value)
		.filter(
			({ donnee_entree }) =>
				donnee_entree.enum_lien_generateur_emetteur_id !== "3",
		);

const fetchEmetteursSdb = ({ value, ctx }: Input): EmetteurChauffage[] =>
	ctx
		.emetteur_chauffage_collection(value)
		.filter(
			({ donnee_entree }) =>
				donnee_entree.enum_lien_generateur_emetteur_id === "3",
		);

const fetchGenerateursSdb = ({ value, ctx }: Input): GenerateurChauffage[] =>
	ctx
		.generateur_chauffage_collection(value)
		.filter(
			({ donnee_entree }) =>
				donnee_entree.enum_lien_generateur_emetteur_id === "3",
		);
