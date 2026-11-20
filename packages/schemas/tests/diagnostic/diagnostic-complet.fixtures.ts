import type { DiagnosticSchema } from "../../src/diagnostic/diagnostic.js";
import { DIAGNOSTIC } from "./diagnostic.fixtures.js";
import { GENERATEURS } from "../generateur/generateurs.fixtures.js";

const BAIE_LNC_POSITION = {
	surface: 2,
	mitoyennete: "exterieur",
	orientation: "sud",
	inclinaison: 90,
} as const;

/**
 * Diagnostic valide couvrant les variantes optionnelles du modèle, pour les
 * tests d'aller-retour : immeuble, espace tampon solarisé et baies de local
 * non chauffé, masques, baies brique de verre et horizontale, cascade,
 * catalogue complet de générateurs, solaire thermique, ballon de stockage
 * indépendant,
 * refroidissement, VMC double flux et panneaux photovoltaïques.
 *
 * Les générateurs du catalogue portent des propriétés superflues (retirées
 * par la validation) : seul l'aller-retour d'une donnée déjà sérialisée est
 * stable à l'identique.
 */
export const DIAGNOSTIC_COMPLET: DiagnosticSchema = {
	...structuredClone(DIAGNOSTIC),
	reference: "diagnostic-complet",
	batiment: {
		...structuredClone(DIAGNOSTIC.batiment),
		type: "immeuble",
		logements: 12,
		appartements_visites: [
			{
				reference: "appartement-temoin",
				description: "Appartement témoin",
				surface_habitable: 62,
				hauteur_sous_plafond: 2.5,
				position: "dernier_etage",
				typologie: "T3",
			},
		],
	},
	logement: {
		description: "Appartement",
		surface_habitable: 62,
		hauteur_sous_plafond: 2.5,
	},
	enveloppe: {
		...structuredClone(DIAGNOSTIC.enveloppe),
		locaux_non_chauffes: [
			...structuredClone(DIAGNOSTIC.enveloppe.locaux_non_chauffes),
			{
				reference: "veranda",
				description: "Véranda",
				type: "espace_tampon_solarise",
				parois: [],
				baies: [
					{
						reference: "veranda-brique-verre",
						description: "Brique de verre",
						type_vitrage: "brique_verre",
						rupteur_pont_thermique: null,
						position: BAIE_LNC_POSITION,
					},
					{
						reference: "veranda-polycarbonate",
						description: "Polycarbonate",
						type_vitrage: "polycarbonate",
						rupteur_pont_thermique: null,
						position: {
							...BAIE_LNC_POSITION,
							orientation: "horizontale",
							inclinaison: 0,
						},
					},
					{
						reference: "veranda-double-vitrage",
						description: "Double vitrage",
						type_vitrage: "double_vitrage",
						materiau_menuiserie: "pvc",
						rupteur_pont_thermique: true,
						position: BAIE_LNC_POSITION,
					},
				],
			},
		],
		baies: [
			...structuredClone(DIAGNOSTIC.enveloppe.baies).map((baie, index) =>
				index === 0
					? {
							...baie,
							position: {
								...baie.position,
								masques: [
									{
										reference: "masque-immeuble-voisin",
										description: "Immeuble voisin",
										type: "homogene",
										hauteur: 15,
									},
									{
										reference: "masque-balcon",
										description: "Balcon",
										type: "balcon_ou_auvent",
										profondeur: 1.2,
									},
								],
							},
						}
					: baie,
			),
			{
				reference: "lanterneau",
				description: "Lanterneau en brique de verre",
				type: "brique_verre_creuse",
				protection_solaire: false,
				type_fermeture: "sans_fermeture",
				annee_installation: null,
				ug: null,
				uw: null,
				u: null,
				sw: null,
				survitrage: null,
				vitrage: { type: "brique_verre" },
				position: {
					surface: 1,
					type_pose: "nu_interieur",
					reference_baie: null,
					inclinaison: 0,
					orientation: "horizontale",
					masques: [],
					mitoyennete: "local_non_chauffe",
					reference_local_non_chauffe: "veranda",
				},
			},
		],
	} as DiagnosticSchema["enveloppe"],
	chauffage: {
		...structuredClone(DIAGNOSTIC.chauffage),
		cascades: [
			{
				reference: "cascade",
				description: "Chaudière et PAC hybride",
				priorite: true,
				generateurs: ["chaudiere", "pac-hybride-gaz"],
			},
		],
		installations: [
			{
				...structuredClone(DIAGNOSTIC.chauffage.installations[0]!),
				solaire_thermique: {
					usage: "chauffage_ecs",
					annee_installation: 2012,
					fch: 0.2,
				},
			},
		],
	},
	refroidissement: {
		installations: [
			{
				reference: "climatisation",
				description: "Climatisation du séjour",
				surface: 30,
				systemes: [
					{
						reference: "systeme-climatiseur",
						description: "Climatiseur",
						reference_generateur: "climatiseur",
					},
				],
			},
		],
	},
	ventilation: {
		installations: [
			{
				reference: "double-flux",
				description: "VMC double flux",
				type: "vmc_double_flux",
				annee_installation: 2018,
				surface: 120,
				installation_collective: false,
				echangeur_thermique: true,
			},
		],
	},
	production: {
		panneaux_photovoltaiques: [
			{
				reference: "pv",
				description: "Panneaux en toiture",
				inclinaison: 30,
				orientation: "sud_est",
				modules: 12,
				surface: 20,
				installation_collective: false,
			},
		],
	},
	generateurs: [
		// Chaudière de référence avec ballon de stockage indépendant
		{
			...structuredClone(DIAGNOSTIC.generateurs[0]!),
			stockage: {
				volume: 150,
				position_volume_chauffe: true,
			},
		},
		...structuredClone(DIAGNOSTIC.generateurs.slice(1)),
		...Object.values(structuredClone(GENERATEURS)),
	] as DiagnosticSchema["generateurs"],
};
