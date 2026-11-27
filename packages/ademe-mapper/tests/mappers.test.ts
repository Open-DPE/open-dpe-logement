import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import { audit, dpe } from "@open-dpe-logement/ademe-schemas";
import { describe, expect, it } from "vitest";
import { type DPE, createContext, mapDiagnostic } from "../src/index.js";

/**
 * Règles de mapping, vérifiées sur une fixture réelle quelconque dont seules
 * les propriétés testées sont modifiées : indépendant du corpus chargé.
 */

// `any` : la donnée source est modifiée librement, d'une version à l'autre.
type Source = any;

const sources: Source[] = (await loadFixtures("dpe")).map(({ xml }) =>
	dpe.parseDPE(parseXML(xml)),
);

/** Première source vérifiant le prédicat, copiée et modifiée. */
function source(
	predicat: (data: Source) => boolean,
	modifie: (data: Source) => void,
): DPE {
	const data = sources.find(predicat);
	if (!data) throw new Error("Aucune fixture ne vérifie le prédicat");
	const copie = structuredClone(data);
	modifie(copie);
	return { ...copie, type: "dpe" };
}

const map = (data: DPE) => mapDiagnostic(createContext(data));

const isMethode = (id: string) => (data: Source) =>
	data.logement.caracteristique_generale.enum_methode_application_dpe_log_id ===
	id;

describe("Bâtiment", () => {
	const batiment = (modifie: (data: Source) => void, methode = "1") =>
		map(source(isMethode(methode), modifie)).batiment;

	it("arrondit l'altitude", () => {
		const { altitude } = batiment((data) => {
			data.logement.meteo.altitude = 375.8;
		});
		expect(altitude).toBe(376);
	});

	it.each([
		["75001", "75001"],
		["20090", "2A000"],
		["20117", "2A000"],
		["20242", "2B000"],
		["20600", "2B000"],
	])("adresse non géocodée, code postal %s : code INSEE %s", (cp, insee) => {
		const { adresse } = batiment((data) => {
			Object.assign(data.administratif.geolocalisation.adresses.adresse_bien, {
				ban_citycode: null,
				ban_postcode: null,
				code_postal_brut: cp,
			});
		});
		expect(adresse.code_insee).toBe(insee);
	});

	it.each([
		["6", 2, 2],
		["6", 12, 12],
		["2", 1, 3],
		["2", null, 3],
		["2", 12, 12],
	])("méthode %s, %s appartement(s) : %s logements", (methode, n, attendu) => {
		const { logements } = batiment((data) => {
			data.logement.caracteristique_generale.nombre_appartement = n;
		}, methode);
		expect(logements).toBe(attendu);
	});
});

describe("Logements visités", () => {
	const surface = (modifie: (data: Source) => void) =>
		map(
			source(
				(data) => data.dpe_immeuble?.logement_visite_collection.length > 0,
				(data) => {
					Object.assign(data.logement.caracteristique_generale, {
						nombre_appartement: 40,
						surface_habitable_immeuble: 3000,
						surface_habitable_logement: 64,
					});
					const [logement] = data.dpe_immeuble.logement_visite_collection;
					delete logement.surface_habitable_logement;
					modifie(data);
				},
			),
		).batiment.appartements_visites[0]!.surface_habitable;

	it("surface déclarée", () => {
		expect(
			surface((data) => {
				data.dpe_immeuble.logement_visite_collection[0].surface_habitable_logement = 52;
			}),
		).toBe(52);
	});

	it("à défaut, surface moyenne des logements de l'immeuble", () => {
		expect(surface(() => {})).toBe(75);
	});

	it("à défaut, surface du logement", () => {
		expect(
			surface((data) => {
				data.logement.caracteristique_generale.nombre_appartement = null;
			}),
		).toBe(64);
	});
});

describe("Panneaux photovoltaïques", () => {
	const panneau = (donnees: Source) =>
		map(
			source(
				() => true,
				(data) => {
					data.logement.production_elec_enr = {
						panneaux_pv_collection: [donnees],
					};
				},
			),
		).production.panneaux_photovoltaiques[0]!;

	const orientation = {
		enum_orientation_pv_id: "3",
		enum_inclinaison_pv_id: "2",
	};

	it("nombre de modules déclaré, à défaut déduit de la surface", () => {
		expect(panneau({ ...orientation, nombre_module: 8 }).modules).toBe(8);
		expect(
			panneau({ ...orientation, surface_totale_capteurs: 16 }).modules,
		).toBe(10);
		expect(
			panneau({ ...orientation, surface_totale_capteurs: 0.5 }).modules,
		).toBe(1);
	});

	it("donnée absente : valeur invalide, jamais une valeur par défaut", () => {
		expect(panneau({})).toMatchObject({
			orientation: undefined,
			inclinaison: undefined,
			modules: undefined,
		});
	});
});

describe("Enveloppe", () => {
	it.each([
		["17", 1970, 2013],
		["18", 1970, 2006],
		["24", 1970, 2001],
		["17", 2015, null],
		["16", 1970, null],
		["26", 1970, null],
	])(
		"mur de matériau %s, bâtiment de %s : construction %s",
		(materiau, annee, attendu) => {
			const { murs } = map(
				source(
					(data) => data.logement.enveloppe.mur_collection.length > 0,
					(data) => {
						data.logement.caracteristique_generale.annee_construction = annee;
						const { donnee_entree } = data.logement.enveloppe.mur_collection[0];
						donnee_entree.enum_materiaux_structure_mur_id = materiau;
						donnee_entree.enum_type_isolation_id = "2";
					},
				),
			).enveloppe;
			expect(murs[0]!.annee_construction).toBe(attendu);
		},
	);

	it("mur : isolation antérieure à la période du matériau", () => {
		const { murs } = map(
			source(
				(data) => data.logement.enveloppe.mur_collection.length > 0,
				(data) => {
					data.logement.caracteristique_generale.annee_construction = 1970;
					const { donnee_entree } = data.logement.enveloppe.mur_collection[0];
					donnee_entree.enum_materiaux_structure_mur_id = "17";
					donnee_entree.enum_type_isolation_id = "3";
					donnee_entree.enum_periode_isolation_id = "6";
				},
			),
		).enveloppe;
		expect(murs[0]!.annee_construction).toBeNull();
	});

	it.each([
		["8", "1", "terrasse"],
		["8", "12", "plancher"],
		["11", "22", "plancher"],
		["16", "1", "terrasse"],
		["9", "1", "rampants"],
		["9", "11", "plancher"],
		["12", "12", "rampants"],
	])(
		"plancher haut de type %s, adjacence %s : %s",
		(type, adjacence, attendu) => {
			const { planchers_hauts } = map(
				source(
					(data) => data.logement.enveloppe.plancher_haut_collection.length > 0,
					(data) => {
						Object.assign(
							data.logement.enveloppe.plancher_haut_collection[0].donnee_entree,
							{
								enum_type_plancher_haut_id: type,
								enum_type_adjacence_id: adjacence,
								enum_cfg_isolation_lnc_id: null,
							},
						);
					},
				),
			).enveloppe;
			expect(planchers_hauts[0]!.configuration).toBe(attendu);
		},
	);

	it("pont thermique : paroi désignée par sa description, espaces ignorés", () => {
		const data = source(
			(item) =>
				item.logement.enveloppe.mur_collection.length > 1 &&
				item.logement.enveloppe.pont_thermique_collection.length > 0,
			(item) => {
				item.logement.enveloppe.mur_collection.forEach(
					(mur: Source, index: number) => {
						mur.donnee_entree.reference = `ref-${index}`;
						mur.donnee_entree.description = `Mur ${index} Sud`;
					},
				);
				Object.assign(
					item.logement.enveloppe.pont_thermique_collection[0].donnee_entree,
					{ reference_1: "mur 1  sud", reference_2: null },
				);
			},
		);
		const { ponts_thermiques } = map(data).enveloppe;
		expect(ponts_thermiques[0]).toMatchObject({ reference_mur: "mur:1:ref-1" });
	});

	describe("pont thermique : repli, parois non identifiables", () => {
		const PARTIEL = { l: 10, k: 0.4, pourcentage: 0.5 };
		const ENTIER = { l: 5, k: 0.2, pourcentage: 1 };

		/** Ponts thermiques sans paroi identifiable, d'un DPE de la méthode donnée. */
		const ponts = (
			valeurs: { l: number; k: number; pourcentage: number }[],
			deperdition: number,
			{ liaison = "4", methode = "1", murs = 0 } = {},
		) =>
			map(
				source(
					(item) =>
						isMethode(methode)(item) &&
						item.logement.enveloppe.mur_collection.length > 0 &&
						item.logement.enveloppe.pont_thermique_collection.length > 0,
					({ logement }) => {
						const { enveloppe, sortie } = logement;
						const [modele] = enveloppe.pont_thermique_collection;
						sortie.deperdition.deperdition_pont_thermique = deperdition;
						enveloppe.mur_collection = enveloppe.mur_collection.slice(0, 1);
						enveloppe.mur_collection[0].donnee_entree.reference = "m0";
						enveloppe.pont_thermique_collection = valeurs.map(
							({ l, k, pourcentage }, index) => ({
								...modele,
								donnee_entree: {
									...modele.donnee_entree,
									description: null,
									enum_type_liaison_id: liaison,
									// Les `murs` premiers ponts désignent le mur
									reference_1: index < murs ? "m0" : "§ inconnu",
									reference_2: null,
									tv_pont_thermique_id: null,
									k_saisi: null,
									l,
									pourcentage_valeur_pont_thermique: pourcentage,
								},
								donnee_intermediaire: { k },
							}),
						);
					},
				),
			).enveloppe.ponts_thermiques;

		it.each(["1", "2", "3", "4", "5"])("liaison %s", (liaison) => {
			const [pont] = ponts([ENTIER], 1, { liaison });
			expect(pont).toMatchObject({
				type: "autre",
				longueur: 5,
				kpt: 0.2,
				pont_thermique_partiel: false,
			});
			expect(pont).not.toHaveProperty("reference_mur");
		});

		it("partiel : pourcentage non inclus dans k", () => {
			// 0,4 x 10 x 0,5 + 0,2 x 5 = 3 W/K
			expect(
				ponts([PARTIEL, ENTIER], 3).map(
					(item) => item.type === "autre" && item,
				),
			).toMatchObject([
				{ kpt: 0.4, pont_thermique_partiel: true },
				{ kpt: 0.2, pont_thermique_partiel: false },
			]);
		});

		it("partiel : pourcentage déjà inclus dans k", () => {
			// 0,4 x 10 + 0,2 x 5 = 5 W/K
			expect(ponts([PARTIEL, ENTIER], 5)).toMatchObject([
				{ kpt: 0.4, pont_thermique_partiel: false },
				{ kpt: 0.2, pont_thermique_partiel: false },
			]);
		});

		it("k inclut déjà la longueur (et le pourcentage)", () => {
			// 0,4 + 0,2 = 0,6 W/K
			expect(ponts([PARTIEL, ENTIER], 0.6)).toMatchObject([
				{ longueur: 10, kpt: 0.04, pont_thermique_partiel: false },
				{ longueur: 5, kpt: 0.04, pont_thermique_partiel: false },
			]);
		});

		it("total inexpliqué : k linéique", () => {
			expect(ponts([PARTIEL, ENTIER], 100)).toMatchObject([
				{ kpt: 0.4, pont_thermique_partiel: true },
				{ kpt: 0.2, pont_thermique_partiel: false },
			]);
		});

		it("valeur nulle : non mappé", () => {
			expect(ponts([{ ...ENTIER, k: 0 }], 0)).toEqual([]);
		});

		it("refends d'un immeuble : tous liés, ou aucun", () => {
			const types = (methode: string, murs: number) =>
				ponts([ENTIER, ENTIER], 2, { methode, murs }).map(({ type }) => type);

			expect(types("6", 2)).toEqual(["refend_mur", "refend_mur"]);
			expect(types("6", 1)).toEqual(["autre", "autre"]);
			expect(types("1", 1)).toEqual(["refend_mur", "autre"]);
		});
	});

	describe("pont thermique : parois citées par la description", () => {
		/** Pont thermique sans référence ni valeur tabulée, parois renommées. */
		const pont = (
			liaison: string,
			description: string,
			noms: { murs?: string[]; baies?: string[] },
		) => {
			const data = source(
				(item) =>
					item.logement.enveloppe.mur_collection.length > 0 &&
					item.logement.enveloppe.baie_vitree_collection.length > 0 &&
					item.logement.enveloppe.pont_thermique_collection.length > 0,
				({ logement: { enveloppe } }) => {
					const renomme = (
						modele: Source,
						prefixe: string,
						valeurs: string[] = [],
					) =>
						valeurs.map((nom, index) => ({
							...modele,
							donnee_entree: {
								...modele.donnee_entree,
								reference: `${prefixe}${index}`,
								reference_paroi: null,
								description: `${nom} - Caractéristiques`,
							},
						}));
					enveloppe.mur_collection = renomme(
						enveloppe.mur_collection[0],
						"m",
						noms.murs,
					);
					enveloppe.baie_vitree_collection = renomme(
						enveloppe.baie_vitree_collection[0],
						"b",
						noms.baies,
					);
					enveloppe.porte_collection = [];
					enveloppe.pont_thermique_collection[0].donnee_intermediaire.k = 0.3;
					Object.assign(enveloppe.pont_thermique_collection[0].donnee_entree, {
						description,
						enum_type_liaison_id: liaison,
						reference_1: null,
						reference_2: null,
						tv_pont_thermique_id: null,
						k_saisi: null,
					});
				},
			);
			return map(data).enveloppe.ponts_thermiques[0]!;
		};

		it.each([
			["Mur  2 Sud / Fenêtre  1 Sud", "mur:1:m1", "baie:0:b0"],
			["Fenêtre 2 Est-Mur 1 Nord", "mur:0:m0", "baie:1:b1"],
		])("%s", (description, mur, baie) => {
			expect(
				pont("5", description, {
					murs: ["Mur 1 Nord", "Mur 2 Sud"],
					baies: ["Fenêtre 1 Sud", "Fenêtre 2 Est"],
				}),
			).toMatchObject({ reference_mur: mur, reference_paroi: baie });
		});

		it.each([
			// Nom inclus dans un autre nom cité
			["Mur 1 Nord / Refend", ["Mur 1", "Mur 1 Nord"], "mur:1:m1"],
			["Mur 10 / Refend", ["Mur 1", "Mur 10"], "mur:1:m1"],
			// Suffixes de refend et de plancher intermédiaire
			["Mur 2 (à gauche du refend)-", ["Mur 1", "Mur 2"], "mur:1:m1"],
			// Paroi scindée
			["Mur 1 / Refend", ["Mur 1 (p2)", "Mur 1 (p1)"], "mur:1:m1"],
			[
				"Mur sur l&apos;extérieur / Refend",
				["Mur sur l'extérieur"],
				"mur:0:m0",
			],
			// Point cardinal composé : « Mur Sud » n'est pas cité
			["Mur Sud-Ouest / Refend", ["Mur Sud", "Mur Est"], null],
			// Deux murs cités, ou deux murs de même nom
			["Mur 1 / Mur 2", ["Mur 1", "Mur 2"], null],
			["Mur 1 / Refend", ["Mur 1", "Mur 1"], null],
		])("%s parmi %j : %s", (description, murs, attendu) => {
			expect(pont("4", description, { murs })).toMatchObject(
				attendu ? { reference_mur: attendu } : { type: "autre" },
			);
		});

		it("prime sur la table de valeurs", () => {
			const data = source(
				(item) =>
					item.logement.enveloppe.mur_collection.length > 1 &&
					item.logement.enveloppe.pont_thermique_collection.length > 0,
				({ logement: { enveloppe } }) => {
					enveloppe.mur_collection.forEach((mur: Source, index: number) => {
						Object.assign(mur.donnee_entree, {
							reference: `m${index}`,
							description: `Mur ${index} - Béton`,
							enum_type_isolation_id: "3",
							enum_type_adjacence_id: "1",
						});
					});
					Object.assign(enveloppe.pont_thermique_collection[0].donnee_entree, {
						description: "Mur 1 / Refend",
						enum_type_liaison_id: "4",
						reference_1: null,
						reference_2: null,
						tv_pont_thermique_id: 5,
					});
				},
			);
			expect(map(data).enveloppe.ponts_thermiques[0]).toMatchObject({
				reference_mur: "mur:1:m1",
			});
		});
	});

	it.each([
		["1", "plancher_bas_collection", "plancher_bas"],
		["3", "plancher_haut_collection", "plancher_haut"],
	])(
		"pont thermique : seul plancher, liaison %s",
		(liaison, collection, kind) => {
			const plancher = (nombre: number, reference: string | null) =>
				map(
					source(
						(item) =>
							item.logement.enveloppe[collection].length > 0 &&
							item.logement.enveloppe.mur_collection.length > 0 &&
							item.logement.enveloppe.pont_thermique_collection.length > 0,
						({ logement: { enveloppe } }) => {
							const [modele] = enveloppe[collection];
							enveloppe[collection] = Array.from(
								{ length: nombre },
								(_, index) => ({
									...modele,
									donnee_entree: {
										...modele.donnee_entree,
										reference: `p${index}`,
										description: null,
									},
								}),
							);
							Object.assign(
								enveloppe.pont_thermique_collection[0].donnee_entree,
								{
									// Le mur est cité par la description
									description: "Mur test / Pont",
									enum_type_liaison_id: liaison,
									reference_1: reference,
									reference_2: null,
									k_saisi: null,
								},
							);
							enveloppe.pont_thermique_collection[0].donnee_intermediaire.k = 0.3;
							enveloppe.mur_collection = enveloppe.mur_collection.slice(0, 1);
							enveloppe.mur_collection[0].donnee_entree.description =
								"Mur test - Béton";
						},
					),
				).enveloppe.ponts_thermiques[0];

			expect(plancher(1, null)).toMatchObject({
				reference_paroi: `${kind}:0:p0`,
			});
			expect(plancher(2, null)).toMatchObject({ type: "autre" });
			// Une référence est donnée : elle désigne une autre paroi
			expect(plancher(1, "§ autre")).toMatchObject({ type: "autre" });
		},
	);

	it.each([
		["1", 0],
		["2", 0],
		["3", 0],
		["4", 0],
		// Valeurs tabulées nulles des menuiseries : le pont est conservé
		["5", 1],
	])(
		"pont thermique forfaitaire nul, liaison %s : %s pont",
		(liaison, nombre) => {
			const { ponts_thermiques } = map(
				source(
					({ logement: { enveloppe } }) =>
						enveloppe.mur_collection.length > 0 &&
						enveloppe.baie_vitree_collection.length > 0 &&
						enveloppe.pont_thermique_collection.length > 0,
					({ logement: { enveloppe } }) => {
						const [pont] = enveloppe.pont_thermique_collection;
						const [mur] = enveloppe.mur_collection;
						const [baie] = enveloppe.baie_vitree_collection;
						mur.donnee_entree.reference = "m0";
						baie.donnee_entree.reference = "b0";
						pont.donnee_intermediaire.k = 0;
						Object.assign(pont.donnee_entree, {
							enum_type_liaison_id: liaison,
							reference_1: "m0",
							reference_2: "b0",
							k_saisi: null,
						});
						enveloppe.pont_thermique_collection = [pont];
					},
				),
			).enveloppe;
			expect(ponts_thermiques).toHaveLength(nombre);
		},
	);

	it("largeur du dormant : en cm, comme la donnée source", () => {
		const { baies, portes } = map(
			source(
				({ logement: { enveloppe } }) =>
					enveloppe.baie_vitree_collection.length > 0 &&
					enveloppe.porte_collection.length > 0,
				({ logement: { enveloppe } }) => {
					Object.assign(enveloppe.baie_vitree_collection[0].donnee_entree, {
						enum_type_baie_id: "4",
						largeur_dormant: 5,
					});
					enveloppe.porte_collection[0].donnee_entree.largeur_dormant = 10;
				},
			),
		).enveloppe;
		expect(baies[0]).toMatchObject({ menuiserie: { largeur_dormant: 5 } });
		expect(portes[0]).toMatchObject({ menuiserie: { largeur_dormant: 10 } });
	});

	it("pont thermique : justifié nul, non mappé", () => {
		const ponts = (k_saisi: number | null) =>
			map(
				source(
					(item) =>
						item.logement.enveloppe.pont_thermique_collection.length > 1,
					({ logement: { enveloppe } }) => {
						const [premier, second] = enveloppe.pont_thermique_collection;
						premier.donnee_entree.k_saisi = k_saisi;
						second.donnee_entree.k_saisi = 0.5;
						enveloppe.pont_thermique_collection = [premier, second];
					},
				),
			).enveloppe.ponts_thermiques;

		expect(ponts(0).map(({ kpt }) => kpt)).toEqual([0.5]);
		expect(ponts(null).map(({ kpt }) => kpt)).toEqual([null, 0.5]);
		// Les références des ponts conservés ne dépendent pas des ponts écartés
		expect(ponts(0)[0]!.reference).toBe(ponts(null)[1]!.reference);
	});

	it("pont thermique : mur sur circulation écarté de la table de valeurs", () => {
		const data = source(
			(item) =>
				item.logement.enveloppe.mur_collection.length > 1 &&
				item.logement.enveloppe.pont_thermique_collection.length > 0,
			(item) => {
				item.logement.enveloppe.mur_collection.forEach(
					(mur: Source, index: number) => {
						Object.assign(mur.donnee_entree, {
							reference: `ref-${index}`,
							description: null,
							enum_type_isolation_id: "3",
							enum_type_adjacence_id: index === 0 ? "14" : "1",
						});
					},
				);
				Object.assign(
					item.logement.enveloppe.pont_thermique_collection[0].donnee_entree,
					{
						reference_1: null,
						reference_2: null,
						tv_pont_thermique_id: 5,
					},
				);
			},
		);
		const { ponts_thermiques } = map(data).enveloppe;
		expect(ponts_thermiques[0]).toMatchObject({ reference_mur: "mur:1:ref-1" });
	});
});

describe("Générateurs", () => {
	const installation = (modifie: (item: Source) => void) =>
		map(
			source(
				(data) =>
					data.logement.installation_chauffage_collection.length === 1 &&
					data.logement.installation_chauffage_collection[0]
						.generateur_chauffage_collection.length === 1 &&
					data.logement.installation_chauffage_collection[0]
						.emetteur_chauffage_collection.length === 1,
				(data) => {
					data.logement.caracteristique_generale.annee_construction = 1970;
					const item = data.logement.installation_chauffage_collection[0];
					for (const { donnee_entree } of [
						...item.generateur_chauffage_collection,
						...item.emetteur_chauffage_collection,
					])
						donnee_entree.enum_lien_generateur_emetteur_id = "1";
					modifie(item);
				},
			),
		);

	const chauffage = (generateur: string, emission: string, energie = "2") =>
		installation((item) => {
			Object.assign(item.generateur_chauffage_collection[0].donnee_entree, {
				enum_type_generateur_ch_id: generateur,
				enum_type_energie_id: energie,
			});
			item.emetteur_chauffage_collection[0].donnee_entree.enum_type_emission_distribution_id =
				emission;
		});

	it.each([
		["113", "2", "32", "chaudiere", "gaz_naturel"],
		["113", "13", "32", "chaudiere", "gpl"],
		["113", "2", "5", "generateur_air_chaud", "gaz_naturel"],
		["114", "3", "32", "chaudiere", "fioul"],
		["115", "5", "32", "chaudiere", "bois_granule"],
		["116", "11", "32", "chaudiere", "charbon"],
	])(
		"chauffage %s, énergie %s, émission %s : %s %s",
		(generateur, energie, emission, type, attendu) => {
			const [premier] = chauffage(generateur, emission, energie).generateurs;
			expect(premier).toMatchObject({ type, energie: attendu });
		},
	);

	it.each(["117", "118", "143", "144"])(
		"chauffage %s hors méthode : entité complète de type invalide",
		(type) => {
			const [premier] = chauffage(type, "32").generateurs;
			expect(premier!.type).toBeUndefined();
			expect(premier!.reference).toMatch(/^generateur:chauffage:0:0/);
		},
	);

	it("émetteur non répertorié : hydraulique avec une chaudière", () => {
		const { emetteurs, installations } = chauffage("85", "41").chauffage;
		expect(emetteurs).toHaveLength(1);
		expect(installations[0]!.systemes[0]!.reseau).toMatchObject({
			type_distribution: "hydraulique",
			emissions: [{ reference_emetteur: emetteurs[0]!.reference }],
		});
	});

	it("émetteur non répertorié : système divisé avec une PAC air/air", () => {
		const { emetteurs, installations } = chauffage("3", "41", "1").chauffage;
		expect(emetteurs).toEqual([]);
		expect(installations[0]!.systemes[0]!.reseau).toBeNull();
	});

	it("cascade : limitée aux générateurs mappés et admis", () => {
		const cascade = (types: string[]) =>
			installation((item) => {
				const [modele] = item.generateur_chauffage_collection;
				item.generateur_chauffage_collection = types.map((type, index) => ({
					...modele,
					donnee_entree: {
						...modele.donnee_entree,
						reference: `g${index}`,
						enum_type_generateur_ch_id: type,
						priorite_generateur_cascade: null,
					},
				}));
			}).chauffage.cascades;

		expect(cascade(["85", "85"])[0]!.generateurs).toHaveLength(2);
		// PAC hybride : seule la partie chaudière est un générateur
		expect(cascade(["145", "148"])).toEqual([]);
		// Poêle bouilleur non admis
		expect(cascade(["85", "48"])).toEqual([]);
	});

	it.each(["82", "83"])(
		"ECS %s hors méthode : entité complète de type invalide",
		(type) => {
			const { generateurs, ecs } = map(
				source(
					(data) =>
						data.logement.installation_ecs_collection[0]
							?.generateur_ecs_collection.length > 0,
					(data) => {
						data.logement.installation_ecs_collection[0].generateur_ecs_collection[0].donnee_entree.enum_type_generateur_ecs_id =
							type;
					},
				),
			);
			const reference = ecs.installations[0]!.systemes[0]!.reference_generateur;
			const generateur = generateurs.find(
				(item) => item.reference === reference,
			);
			expect(generateur).toBeDefined();
			expect(generateur!.type).toBeUndefined();
		},
	);

	it.each([
		["45", null],
		["46", 1985],
		["54", 1985],
		["93", 1985],
		["101", 1985],
		["120", 2015],
		["126", 2017],
		["124", 2019],
	])("ECS %s : installation en %s", (type, annee) => {
		const { generateurs } = map(
			source(
				(data) =>
					data.logement.installation_ecs_collection[0]
						?.generateur_ecs_collection.length > 0,
				(data) => {
					data.logement.caracteristique_generale.annee_construction = 1970;
					data.logement.installation_ecs_collection[0].generateur_ecs_collection[0].donnee_entree.enum_type_generateur_ecs_id =
						type;
				},
			),
		);
		const generateur = generateurs.find(({ reference }) =>
			reference.startsWith("generateur:ecs:0:0"),
		);
		expect(generateur!.annee_installation).toBe(annee);
	});
});

describe("Référence d'un Audit", async () => {
	const [fixture] = await loadFixtures("audit");

	it.skipIf(!fixture)("identifie le logement (scénario, étape)", () => {
		const data = audit.parseAudit(parseXML(fixture!.xml));
		const references = data.logement_collection.map(
			(logement) =>
				mapDiagnostic(createContext({ ...data, type: "audit", logement }))
					.reference,
		);
		expect(new Set(references).size).toBe(references.length);
		expect(references[0]).toMatch(new RegExp(`^${data.numero_audit}:`));
	});
});

describe("Générateurs mixtes", () => {
	// Une installation de chauffage et une d'ECS, chacune avec un générateur au
	// gaz naturel, liés dans la donnée source
	const generateurs = (data: Source) => ({
		chauffage:
			data.logement.installation_chauffage_collection[0]
				?.generateur_chauffage_collection ?? [],
		ecs:
			data.logement.installation_ecs_collection[0]?.generateur_ecs_collection ??
			[],
	});
	const isMixte = (data: Source) => {
		const { chauffage, ecs } = generateurs(data);
		return (
			data.logement.installation_chauffage_collection.length === 1 &&
			data.logement.installation_ecs_collection.length === 1 &&
			chauffage.length === 1 &&
			ecs.length === 1 &&
			chauffage[0].donnee_entree.enum_type_energie_id === "2" &&
			ecs[0].donnee_entree.enum_type_energie_id === "2" &&
			Boolean(ecs[0].donnee_entree.reference_generateur_mixte)
		);
	};

	/** Lien source : `ecs` (référence mixte de l'ECS) et `chauffage` (celle du chauffage). */
	const mixte = (
		lien: {
			ecs: (ref: string) => string | null;
			chauffage: (ref: string) => string | null;
		},
		modifie: (data: Source) => void = () => {},
	) =>
		map(
			source(isMixte, (data) => {
				const { chauffage, ecs } = generateurs(data);
				const [c, e] = [chauffage[0].donnee_entree, ecs[0].donnee_entree];
				const [refC, refE] = [c.reference, e.reference];
				e.reference_generateur_mixte = lien.ecs(refC);
				c.reference_generateur_mixte = lien.chauffage(refE);
				modifie(data);
			}),
		);

	const referencesSystemes = (diagnostic: ReturnType<typeof map>) => ({
		chauffage:
			diagnostic.chauffage.installations[0]!.systemes[0]!.reference_generateur,
		ecs: diagnostic.ecs.installations[0]!.systemes[0]!.reference_generateur,
	});

	it.each([
		[
			"l'ECS désigne le chauffage",
			{ ecs: (c: string) => `${c}#1`, chauffage: () => null },
		],
		[
			"le chauffage désigne l'ECS",
			{ ecs: () => "autre#2", chauffage: (e: string) => `${e}#1` },
		],
		[
			"référence mixte commune",
			{ ecs: () => "commun#1", chauffage: () => "commun#1" },
		],
	])("lien source : %s", (_, lien) => {
		const diagnostic = mixte(lien);
		const { chauffage, ecs } = referencesSystemes(diagnostic);
		expect(ecs).toBe(chauffage);
		expect(chauffage).toMatch(/^generateur:chauffage:/);
		expect(
			diagnostic.generateurs.filter(({ reference }) => reference === chauffage),
		).toHaveLength(1);
		expect(
			diagnostic.generateurs.some(({ reference }) =>
				reference.startsWith("generateur:ecs:"),
			),
		).toBe(false);
	});

	it("types différents : générateurs conservés séparément", () => {
		const diagnostic = mixte(
			{ ecs: (c) => `${c}#1`, chauffage: () => null },
			(data) => {
				// Ballon électrique, mappé en chauffe-eau électrique
				Object.assign(generateurs(data).ecs[0].donnee_entree, {
					enum_type_generateur_ecs_id: "69",
					enum_type_energie_id: "1",
				});
			},
		);
		const { chauffage, ecs } = referencesSystemes(diagnostic);
		expect(ecs).not.toBe(chauffage);
		expect(ecs).toMatch(/^generateur:ecs:/);
	});

	it("valeurs du chauffage prioritaires, complétées par l'ECS", () => {
		const diagnostic = mixte(
			{ ecs: (c) => `${c}#1`, chauffage: () => null },
			(data) => {
				const { chauffage, ecs } = generateurs(data);
				chauffage[0].donnee_entree.position_volume_chauffe = true;
				Object.assign(ecs[0].donnee_entree, {
					position_volume_chauffe: false,
					enum_type_stockage_ecs_id: "3",
					volume_stockage: 150,
				});
			},
		);
		const generateur = diagnostic.generateurs.find(
			({ reference }) => reference === referencesSystemes(diagnostic).chauffage,
		) as {
			position: { position_volume_chauffe: boolean };
			stockage?: { volume: number } | null;
		};
		expect(generateur.position.position_volume_chauffe).toBe(true);
		expect(generateur.stockage?.volume).toBe(150);
	});
});

describe("PAC air/air de chauffage et de climatisation", () => {
	const isPac = (data: Source) =>
		data.logement.installation_chauffage_collection.length === 1 &&
		data.logement.installation_chauffage_collection[0]
			.generateur_chauffage_collection.length === 1 &&
		["1", "2", "3"].includes(
			data.logement.installation_chauffage_collection[0]
				.generateur_chauffage_collection[0].donnee_entree
				.enum_type_generateur_ch_id,
		) &&
		data.logement.climatisation_collection?.length === 1 &&
		["1", "2", "3"].includes(
			data.logement.climatisation_collection[0].donnee_entree
				.enum_type_generateur_fr_id,
		);

	const reference = (diagnostic: ReturnType<typeof map>) => ({
		chauffage:
			diagnostic.chauffage.installations[0]!.systemes[0]!.reference_generateur,
		refroidissement:
			diagnostic.refroidissement.installations[0]!.systemes[0]!
				.reference_generateur,
	});

	it("une PAC de chaque côté : un seul générateur", () => {
		const diagnostic = map(source(isPac, () => {}));
		const { chauffage, refroidissement } = reference(diagnostic);
		expect(refroidissement).toBe(chauffage);
		expect(
			diagnostic.generateurs.filter(({ type }) => type === "pac_air_air"),
		).toHaveLength(1);
	});

	it("deux climatisations : aucune fusion", () => {
		const diagnostic = map(
			source(isPac, (data) => {
				const [clim] = data.logement.climatisation_collection;
				const copie = structuredClone(clim);
				copie.donnee_entree.reference = `${clim.donnee_entree.reference}-bis`;
				data.logement.climatisation_collection.push(copie);
			}),
		);
		const { chauffage, refroidissement } = reference(diagnostic);
		expect(refroidissement).not.toBe(chauffage);
	});
});
