import type { DiagnosticDto } from "../../src/diagnostic/diagnostic.js";

/** Année de construction du bâtiment. */
export const ANNEE_CONSTRUCTION = 1990;

/** Année d'établissement du diagnostic (`DIAGNOSTIC.date_etablissement`). */
export const ANNEE_ETABLISSEMENT = 2024;

/**
 * Diagnostic valide d'une maison construite en 1990, établi en 2024 : toutes
 * les années sont comprises dans cet intervalle, toutes les références sont
 * résolues.
 *
 * - Enveloppe : un garage (local non chauffé), deux murs (extérieur, garage),
 *   un plancher bas sur terre-plein, un plancher haut sous combles, deux baies
 *   formant une double fenêtre, une porte sur le garage, un pont thermique de
 *   chaque type
 * - Chauffage : chaudière gaz, réseau hydraulique et radiateurs
 * - ECS : chauffe-eau électrique
 * - Ventilation : VMC simple flux autoréglable
 * - Refroidissement et production : aucun
 */
export const DIAGNOSTIC: DiagnosticDto = {
	reference: "diagnostic-1",
	date_visite: "2024-05-15",
	date_etablissement: "2024-06-01",
	batiment: {
		type: "maison",
		annee_construction: ANNEE_CONSTRUCTION,
		annee_renovation: null,
		altitude: 100,
		logements: 1,
		niveaux: 1,
		surface_habitable: 120,
		hauteur_sous_plafond: 2.5,
		materiaux_anciens: false,
		rnb_id: null,
		adresse: {
			ban_id: null,
			nom: "1 rue de la Paix",
			code_postal: "75001",
			code_insee: "75056",
			commune: "Paris",
		},
		appartements_visites: [],
	},
	logement: null,
	enveloppe: {
		exposition_multiple: true,
		q4pa_conv: null,
		brasseurs_air: false,
		niveaux: [
			{
				reference: "rdc",
				description: "Rez-de-chaussée",
				surface: 120,
				inertie_paroi_verticale: "lourde",
				inertie_plancher_bas: "lourde",
				inertie_plancher_haut: "legere",
			},
		],
		locaux_non_chauffes: [
			{
				reference: "garage",
				description: "Garage accolé",
				type: "garage",
				parois: [
					{
						reference: "garage-mur-exterieur",
						description: "Mur extérieur du garage",
						isolation: false,
						position: { mitoyennete: "exterieur", surface: 20 },
					},
				],
				baies: [],
			},
		],
		murs: [
			{
				reference: "mur-exterieur",
				description: "Mur extérieur",
				composants: [
					{
						materiau: "bloc_beton_creux",
						epaisseur: 20,
						materiau_ancien: false,
						u0: null,
					},
				],
				doublage: "sans_doublage",
				enduit_isolant: false,
				inertie: "lourde",
				annee_construction: null,
				annee_renovation: null,
				u0: null,
				u: null,
				position: {
					mitoyennete: "exterieur",
					reference_local_non_chauffe: null,
					surface: 80,
				},
				isolation: {
					etat: true,
					type: "iti",
					annee_installation: 2010,
					epaisseur: 10,
					resistance_thermique: null,
				},
			},
			{
				reference: "mur-garage",
				description: "Mur sur garage",
				composants: [
					{
						materiau: "bloc_beton_creux",
						epaisseur: 20,
						materiau_ancien: false,
						u0: null,
					},
				],
				doublage: null,
				enduit_isolant: null,
				inertie: null,
				annee_construction: null,
				annee_renovation: null,
				u0: null,
				u: null,
				position: {
					mitoyennete: "local_non_chauffe",
					reference_local_non_chauffe: "garage",
					surface: 15,
				},
				isolation: { etat: null },
			},
		],
		planchers_bas: [
			{
				reference: "plancher-bas",
				description: "Dalle sur terre-plein",
				type: "dalle_beton",
				inertie: "lourde",
				annee_construction: null,
				annee_renovation: null,
				u0: null,
				u: null,
				position: {
					mitoyennete: "terre_plein",
					reference_local_non_chauffe: null,
					surface: 120,
					surface_ue: 120,
					perimetre_ue: 44,
				},
				isolation: { etat: false },
			},
		],
		planchers_hauts: [
			{
				reference: "plancher-haut",
				description: "Plafond sous combles perdus",
				configuration: "plancher",
				type: "plafond_bois_sur_solives_bois",
				inertie: "legere",
				annee_construction: null,
				annee_renovation: null,
				u0: null,
				u: null,
				position: {
					mitoyennete: "exterieur",
					reference_local_non_chauffe: null,
					surface: 120,
				},
				isolation: {
					etat: true,
					type: null,
					annee_installation: null,
					epaisseur: null,
					resistance_thermique: null,
				},
			},
		],
		baies: [
			{
				reference: "fenetre-sud",
				description: "Fenêtre sud",
				type: "fenetre_battante",
				protection_solaire: false,
				type_fermeture: "volets_roulants_aluminium",
				annee_installation: 2015,
				ug: null,
				uw: null,
				u: null,
				sw: null,
				survitrage: null,
				vitrage: {
					type: "double_vitrage",
					nature_lame: "argon",
					epaisseur_lame: 16,
				},
				menuiserie: {
					materiau: "pvc",
					largeur_dormant: null,
					soubassement: false,
					joint: true,
					retour_isolation: null,
					rupteur_pont_thermique: null,
				},
				position: {
					surface: 2,
					type_pose: "nu_interieur",
					reference_baie: "fenetre-sud-interieure",
					inclinaison: 90,
					orientation: "sud",
					masques: [],
					mitoyennete: "exterieur",
					reference_local_non_chauffe: null,
				},
			},
			{
				reference: "fenetre-sud-interieure",
				description: "Fenêtre sud intérieure (double fenêtre)",
				type: "fenetre_battante",
				protection_solaire: false,
				type_fermeture: "sans_fermeture",
				annee_installation: null,
				ug: null,
				uw: null,
				u: null,
				sw: null,
				survitrage: null,
				vitrage: { type: "simple_vitrage" },
				menuiserie: {
					materiau: "bois",
					largeur_dormant: null,
					soubassement: false,
					joint: null,
					retour_isolation: null,
					rupteur_pont_thermique: null,
				},
				position: {
					surface: 2,
					type_pose: "nu_interieur",
					reference_baie: "fenetre-sud",
					inclinaison: 90,
					orientation: "sud",
					masques: [],
					mitoyennete: "exterieur",
					reference_local_non_chauffe: null,
				},
			},
		],
		portes: [
			{
				reference: "porte-garage",
				description: "Porte de service sur garage",
				isolation: null,
				materiau: "bois",
				annee_installation: null,
				u: null,
				position: {
					surface: 2,
					sas: false,
					type_pose: "nu_interieur",
					mitoyennete: "local_non_chauffe",
					reference_local_non_chauffe: "garage",
				},
				menuiserie: {
					largeur_dormant: null,
					joint: null,
					retour_isolation: null,
				},
				vitrage: null,
			},
		],
		ponts_thermiques: [
			{
				reference: "pt-plancher-bas",
				description: "Liaison plancher bas / mur extérieur",
				type: "plancher_bas_mur",
				longueur: 44,
				kpt: null,
				reference_mur: "mur-exterieur",
				reference_paroi: "plancher-bas",
			},
			{
				reference: "pt-plancher-haut",
				description: "Liaison plancher haut / mur extérieur",
				type: "plancher_haut_mur",
				longueur: 44,
				kpt: null,
				reference_mur: "mur-exterieur",
				reference_paroi: "plancher-haut",
			},
			{
				reference: "pt-baie",
				description: "Liaison fenêtre sud / mur extérieur",
				type: "baie_mur",
				longueur: 6,
				kpt: null,
				reference_mur: "mur-exterieur",
				reference_paroi: "fenetre-sud",
			},
			{
				reference: "pt-porte",
				description: "Liaison porte / mur sur garage",
				type: "porte_mur",
				longueur: 5,
				kpt: null,
				reference_mur: "mur-garage",
				reference_paroi: "porte-garage",
			},
			{
				reference: "pt-refend",
				description: "Liaison refend / mur extérieur",
				type: "refend_mur",
				longueur: 2.5,
				kpt: null,
				reference_mur: "mur-exterieur",
				pont_thermique_partiel: false,
			},
			{
				reference: "pt-plancher-intermediaire",
				description: "Liaison plancher intermédiaire / mur extérieur",
				type: "plancher_intermediaire_mur",
				longueur: 10,
				kpt: null,
				reference_mur: "mur-exterieur",
				pont_thermique_partiel: true,
			},
			{
				reference: "pt-autre",
				description: "Liaison de parois non identifiées",
				type: "autre",
				longueur: 3,
				kpt: 0.4,
				pont_thermique_partiel: false,
			},
		],
	},
	chauffage: {
		emetteurs: [
			{
				reference: "radiateurs",
				description: "Radiateurs en fonte",
				type: "radiateur_bitube",
				temperature_distribution: "haute",
				robinet_thermostatique: true,
				annee_installation: ANNEE_CONSTRUCTION,
			},
		],
		cascades: [],
		installations: [
			{
				reference: "installation-chauffage",
				description: "Installation de chauffage",
				surface: 120,
				regulation: "absent",
				programmation: "central_avec_minimum_temperature",
				comptage_individuel: false,
				solaire_thermique: null,
				systemes: [
					{
						reference: "systeme-chaudiere",
						description: "Chaudière et radiateurs",
						reference_generateur: "chaudiere",
						reseau: {
							type_distribution: "hydraulique",
							temperature_distribution: "haute",
							fluide_frigorigene: false,
							circulateur_externe: null,
							niveaux_desservis: 1,
							isolation: null,
							emissions: [{ reference_emetteur: "radiateurs" }],
						},
					},
				],
			},
		],
	},
	ecs: {
		installations: [
			{
				reference: "installation-ecs",
				description: "Installation ECS",
				surface: 120,
				solaire_thermique: null,
				systemes: [
					{
						reference: "systeme-ecs",
						description: "Chauffe-eau électrique",
						reference_generateur: "chauffe-eau",
						reseau: {
							alimentation_contigue: true,
							niveaux_desservis: 1,
							isolation: null,
							bouclage: null,
						},
					},
				],
			},
		],
	},
	refroidissement: { installations: [] },
	ventilation: {
		installations: [
			{
				reference: "vmc",
				description: "VMC simple flux",
				type: "vmc_simple_flux_autoreglable",
				annee_installation: 2005,
				surface: 120,
				installation_collective: false,
			},
		],
	},
	production: { panneaux_photovoltaiques: [] },
	generateurs: [
		{
			reference: "chaudiere",
			description: "Chaudière gaz à condensation",
			annee_installation: 2015,
			type: "chaudiere",
			energie: "gaz_naturel",
			position: {
				generateur_collectif: false,
				generateur_multi_batiment: false,
				position_volume_chauffe: true,
			},
			signaletique: {
				pn: 24,
				mode_combustion: "condensation",
				ventouse: true,
				regulation: null,
				pveilleuse: null,
				qp0: null,
				rpn: null,
				rpint: null,
				tfonc30: null,
				tfonc100: null,
			},
			stockage: null,
		},
		{
			reference: "chauffe-eau",
			description: "Chauffe-eau électrique 200 L",
			annee_installation: 2018,
			type: "chauffe_eau",
			energie: "electricite",
			position: {
				generateur_collectif: false,
				generateur_multi_batiment: false,
				position_volume_chauffe: true,
			},
			signaletique: {
				pn: null,
				label: null,
			},
			stockage: {
				volume: 200,
				ballon_vertical: true,
				position_volume_chauffe: true,
			},
		},
	],
};

/**
 * Copie profonde de `value` dont l'élément situé à `path` reçoit `patch`.
 * Sert à dériver un cas invalide d'une fixture valide.
 */
export function patchAt<T>(
	value: T,
	path: (string | number)[],
	patch: Record<string, unknown>,
): T {
	const copy = structuredClone(value);
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const target = path.reduce<any>((node, key) => node[key], copy);
	Object.assign(target, patch);
	return copy;
}
