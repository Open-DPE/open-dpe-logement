import { describe, expect, it } from "vitest";
import {
	isBriqueVerre,
	isFenetre,
	isPolycarbonate,
	isVitrageComplexe,
} from "../../src/enveloppe/enveloppe.baie.js";
import {
	isAutreLocalNonChauffe,
	isEspaceTamponSolarise,
} from "../../src/enveloppe/enveloppe.local-non-chauffe.js";
import {
	isMasqueLointain,
	isMasqueLointainHomogene,
	isMasqueLointainNonHomogene,
	isMasqueProche,
	isMasqueProcheBalconOuAuvent,
	isMasqueProcheFondBalconOuLoggias,
	isMasqueProcheParoiLaterale,
} from "../../src/enveloppe/enveloppe.masque.js";
import {
	TypePontThermique,
	isPontThermiqueAutre,
	isPontThermiqueBaieMur,
	isPontThermiquePlancherBasMur,
	isPontThermiquePlancherHautMur,
	isPontThermiquePlancherIntermediaireMur,
	isPontThermiquePorteMur,
	isPontThermiqueRefendMur,
} from "../../src/enveloppe/enveloppe.pont-thermique.js";
import {
	isBaie,
	isMur,
	isPlancherBas,
	isPlancherHaut,
	isPorte,
	type Paroi,
} from "../../src/enveloppe/enveloppe.paroi.js";
import * as lnc from "../../src/enveloppe/enveloppe.local-non-chauffe.baie.js";
import { DIAGNOSTIC, patchAt } from "../diagnostic/diagnostic.fixtures.js";
import { DIAGNOSTIC_COMPLET } from "../diagnostic/diagnostic-complet.fixtures.js";
import {
	expectIssue,
	expectStructureIssue,
	expectValid,
	issuesOf,
	parseWith,
	type Path,
	MESSAGES,
	tryParse,
} from "../helpers.js";

const BAIE = ["enveloppe", "baies", 0];
const POSITION_BAIE = [...BAIE, "position"];

describe("Baies", () => {
	it.each([
		["brique de verre", "brique_verre_pleine", { type: "brique_verre" }],
		["polycarbonate", "polycarbonate", { type: "polycarbonate" }],
	])("accepte une baie %s", (_, type, vitrage) => {
		expectValid(parseWith(BAIE, { type, vitrage }));
	});

	it.each([
		["simple vitrage", { type: "simple_vitrage" }],
		[
			"triple vitrage",
			{ type: "triple_vitrage_fe", nature_lame: "krypton", epaisseur_lame: 12 },
		],
	])("accepte une fenêtre en %s", (_, vitrage) => {
		expectValid(parseWith(BAIE, { vitrage }));
	});

	it("rejette une fenêtre en vitrage inconnu", () => {
		expectStructureIssue(parseWith(BAIE, { vitrage: { type: null } }), [
			...BAIE,
			"vitrage",
			"type",
		]);
	});

	it.each([
		["fenetre_battante", true],
		["fenetre_coulissante", true],
		["porte_fenetre_coulissante", true],
		["porte_fenetre_battante", true],
		["brique_verre_pleine", false],
		["polycarbonate", false],
	])("discrimine une fenêtre : %s", (type, attendu) => {
		expect(isFenetre({ type } as never)).toBe(attendu);
	});

	it.each([
		["simple_vitrage", false],
		["double_vitrage", true],
		["double_vitrage_fe", true],
		["triple_vitrage", true],
		["triple_vitrage_fe", true],
		["polycarbonate", false],
	])("discrimine un vitrage complexe : %s", (type, attendu) => {
		expect(isVitrageComplexe({ type } as never)).toBe(attendu);
	});

	it("accepte un survitrage", () => {
		expectValid(
			parseWith(BAIE, {
				survitrage: { type: "survitrage_fe", epaisseur_lame: 10 },
			}),
		);
	});

	it("accepte une baie horizontale d'inclinaison nulle", () => {
		expectValid(
			parseWith(POSITION_BAIE, { orientation: "horizontale", inclinaison: 0 }),
		);
	});

	it("rejette une baie horizontale inclinée", () => {
		expectStructureIssue(
			parseWith(POSITION_BAIE, { orientation: "horizontale", inclinaison: 45 }),
			POSITION_BAIE,
		);
	});

	it("rejette une baie verticale d'inclinaison nulle", () => {
		expectStructureIssue(
			parseWith(POSITION_BAIE, { inclinaison: 0 }),
			POSITION_BAIE,
		);
	});

	it("rejette un facteur solaire supérieur à 1", () => {
		expectStructureIssue(parseWith(BAIE, { sw: 1.2 }), [...BAIE, "sw"]);
	});

	it("rejette un vitrage incompatible avec le type de baie", () => {
		expectStructureIssue(parseWith(BAIE, { type: "polycarbonate" }), [
			...BAIE,
			"vitrage",
			"type",
		]);
	});

	it("accepte une baie sur un local non chauffé", () => {
		const result = parseWith(POSITION_BAIE, {
			mitoyennete: "local_non_chauffe",
			reference_local_non_chauffe: "garage",
		});
		expectValid(result);
		if (result.success) {
			const { baies, locaux_non_chauffes } = result.data.enveloppe;
			expect(baies[0]!.position.local_non_chauffe).toBe(locaux_non_chauffes[0]);
		}
	});

	it("rejette une baie qui ne référence aucune baie existante", () => {
		expectIssue(
			parseWith(POSITION_BAIE, { reference_baie: "inconnue" }),
			[...POSITION_BAIE, "reference_baie"],
			MESSAGES.reference_inconnue,
		);
	});

	it("gardes de type", () => {
		const result = tryParse(DIAGNOSTIC);
		if (!result.success) throw result.error;
		const baie = result.data.enveloppe.baies[0]!;
		expect(isFenetre(baie)).toBe(true);
		expect(isBriqueVerre(baie)).toBe(false);
		expect(isPolycarbonate(baie)).toBe(false);
	});
});

describe("Masques", () => {
	const MASQUES = [
		{
			masque: {
				reference: "masque",
				description: "",
				type: "homogene",
				hauteur: 20,
			},
			gardes: [isMasqueLointain, isMasqueLointainHomogene],
		},
		{
			masque: {
				reference: "masque",
				description: "",
				type: "non_homogene",
				hauteur: 20,
				secteur: "central_sud",
			},
			gardes: [isMasqueLointain, isMasqueLointainNonHomogene],
		},
		{
			masque: {
				reference: "masque",
				description: "",
				type: "paroi_laterale_avec_obstacle_au_sud",
			},
			gardes: [isMasqueProche, isMasqueProcheParoiLaterale],
		},
		{
			masque: {
				reference: "masque",
				description: "",
				type: "fond_et_flanc_loggias",
				profondeur: 1,
			},
			gardes: [isMasqueProche, isMasqueProcheFondBalconOuLoggias],
		},
		{
			masque: {
				reference: "masque",
				description: "",
				type: "balcon_ou_auvent",
				profondeur: 1.5,
			},
			gardes: [isMasqueProche, isMasqueProcheBalconOuAuvent],
		},
	];

	it.each(MASQUES)("accepte un masque $masque.type", ({ masque, gardes }) => {
		const result = parseWith(POSITION_BAIE, { masques: [masque] });
		expectValid(result);
		if (!result.success) return;
		const parse = result.data.enveloppe.baies[0]!.position.masques[0]!;
		for (const garde of gardes) expect(garde(parse)).toBe(true);
	});

	it("rejette un masque lointain d'une hauteur de 90°", () => {
		expectStructureIssue(
			parseWith(POSITION_BAIE, {
				masques: [{ description: "", type: "homogene", hauteur: 90 }],
			}),
			[...POSITION_BAIE, "masques", 0],
		);
	});
});

describe("Positions et mitoyenneté", () => {
	it("rejette un local non chauffé sans référence", () => {
		expectStructureIssue(
			parseWith(["enveloppe", "murs", 1, "position"], {
				reference_local_non_chauffe: null,
			}),
			["enveloppe", "murs", 1, "position"],
		);
	});

	it("rejette une référence de local non chauffé hors mitoyenneté local non chauffé", () => {
		expectStructureIssue(
			parseWith(["enveloppe", "murs", 0, "position"], {
				reference_local_non_chauffe: "garage",
			}),
			["enveloppe", "murs", 0, "position"],
		);
	});

	it("rejette un plancher bas sur terre-plein sans surface Ue", () => {
		const value = structuredClone(DIAGNOSTIC);
		const position = value.enveloppe.planchers_bas[0]!.position as Record<
			string,
			unknown
		>;
		delete position["surface_ue"];
		expectStructureIssue(tryParse(value), [
			"enveloppe",
			"planchers_bas",
			0,
			"position",
		]);
	});

	it("accepte un plancher haut sur local non chauffé", () => {
		expectValid(
			parseWith(["enveloppe", "planchers_hauts", 0, "position"], {
				mitoyennete: "local_non_chauffe",
				reference_local_non_chauffe: "garage",
			}),
		);
	});

	it("accepte un plancher bas sur local non chauffé", () => {
		expectValid(
			parseWith(["enveloppe", "planchers_bas", 0], {
				position: {
					mitoyennete: "local_non_chauffe",
					reference_local_non_chauffe: "garage",
					surface: 120,
				},
			}),
		);
	});
});

describe("Isolation", () => {
	const ISOLATION = ["enveloppe", "planchers_bas", 0, "isolation"];

	it.each([
		["absente", { etat: false }],
		["inconnue", { etat: null }],
		[
			"de type inconnu",
			{
				etat: true,
				type: null,
				annee_installation: null,
				epaisseur: null,
				resistance_thermique: null,
			},
		],
		[
			"connue",
			{
				etat: true,
				type: "ite",
				annee_installation: null,
				epaisseur: null,
				resistance_thermique: 3.5,
			},
		],
	])("accepte une isolation %s", (_, isolation) => {
		expectValid(parseWith(["enveloppe", "planchers_bas", 0], { isolation }));
	});

	it.each([
		["planchers_bas", 0],
		["planchers_hauts", 0],
		["murs", 0],
	] as const)(
		"rejette une isolation %s antérieure à la rénovation de la paroi",
		(collection, index) => {
			const path: Path = ["enveloppe", collection, index];
			expectIssue(
				parseWith(path, {
					annee_construction: 2000,
					annee_renovation: 2010,
					isolation: {
						etat: true,
						type: "ite",
						annee_installation: 2005,
						epaisseur: null,
						resistance_thermique: null,
					},
				}),
				[...path, "isolation", "annee_installation"],
				MESSAGES.isolation_paroi,
			);
		},
	);

	it.each([
		["planchers_bas", 0],
		["planchers_hauts", 0],
		["murs", 0],
	] as const)(
		"ne remonte qu'une issue par année hors bornes sur %s",
		(collection, index) => {
			const path: Path = ["enveloppe", collection, index];
			const result = parseWith(path, {
				annee_construction: 2030,
				annee_renovation: 2030,
				isolation: {
					etat: true,
					type: "ite",
					annee_installation: 2030,
					epaisseur: null,
					resistance_thermique: null,
				},
			});
			expect(issuesOf(result).sort()).toEqual(
				[
					[...path, "annee_construction"],
					[...path, "annee_renovation"],
					[...path, "isolation", "annee_installation"],
				]
					.map((p) => `${p.join(".")} : ${MESSAGES.annee_max}`)
					.sort(),
			);
		},
	);

	it("rejette une isolation connue sans année d'installation renseignée", () => {
		const result = parseWith(["enveloppe", "planchers_bas", 0], {
			isolation: { etat: true, type: "ite" },
		});
		expectStructureIssue(result, ISOLATION);
	});
});

describe("Locaux non chauffés", () => {
	const LOCAL = ["enveloppe", "locaux_non_chauffes", 0];
	const BAIE_LNC = {
		reference: "verriere",
		description: "Verrière",
		type_vitrage: "simple_vitrage",
		materiau_menuiserie: "metal",
		rupteur_pont_thermique: null,
		position: {
			surface: 4,
			mitoyennete: "exterieur",
			orientation: "sud",
			inclinaison: 90,
		},
	};

	it("accepte un espace tampon solarisé avec une baie", () => {
		const result = parseWith(LOCAL, {
			type: "espace_tampon_solarise",
			baies: [BAIE_LNC],
		});
		expectValid(result);
		if (result.success) {
			const local = result.data.enveloppe.locaux_non_chauffes[0]!;
			expect(isEspaceTamponSolarise(local)).toBe(true);
			expect(isAutreLocalNonChauffe(local)).toBe(false);
		}
	});

	it("rejette un espace tampon solarisé sans baie", () => {
		expectStructureIssue(parseWith(LOCAL, { type: "espace_tampon_solarise" }), [
			...LOCAL,
			"baies",
		]);
	});

	it("rejette un espace tampon solarisé sans baie verticale sur l'extérieur", () => {
		expectIssue(
			parseWith(LOCAL, {
				type: "espace_tampon_solarise",
				baies: [
					{
						...BAIE_LNC,
						position: {
							...BAIE_LNC.position,
							orientation: "horizontale",
							inclinaison: 0,
						},
					},
				],
			}),
			[...LOCAL, "baies"],
			"espace tampon solarisé sans baie verticale donnant sur l'extérieur",
		);
	});

	it("accepte un local sans paroi avec une baie", () => {
		expectValid(parseWith(LOCAL, { parois: [], baies: [BAIE_LNC] }));
	});

	it("rejette un local sans paroi ni baie", () => {
		expectIssue(
			parseWith(LOCAL, { parois: [] }),
			LOCAL,
			"local non chauffé sans paroi ni baie",
		);
	});
});

describe("Portes", () => {
	const PORTE: Path = ["enveloppe", "portes", 0];

	it("accepte une surface vitrée de 60 % de la porte", () => {
		expectValid(
			parseWith(PORTE, { vitrage: { surface: 1.2, type: "double_vitrage" } }),
		);
	});

	it("rejette une surface vitrée supérieure à 60 % de la porte", () => {
		expectIssue(
			parseWith(PORTE, { vitrage: { surface: 1.3, type: null } }),
			[...PORTE, "vitrage", "surface"],
			"surface vitrée supérieure à 60 % de la surface de la porte",
		);
	});
});

describe("Parois", () => {
	const enveloppe = () => {
		const result = tryParse(DIAGNOSTIC);
		if (!result.success) throw result.error;
		return result.data.enveloppe;
	};

	const gardes = [isMur, isPlancherBas, isPlancherHaut, isBaie, isPorte];

	it.each([
		["murs", "mur", isMur],
		["planchers_bas", "plancher_bas", isPlancherBas],
		["planchers_hauts", "plancher_haut", isPlancherHaut],
		["baies", "baie", isBaie],
		["portes", "porte", isPorte],
	] as const)("discrimine les %s par _kind (%s)", (collection, kind, garde) => {
		const parois: readonly Paroi[] = enveloppe()[collection];
		expect(parois.length).toBeGreaterThan(0);
		for (const paroi of parois) {
			expect(paroi._kind).toBe(kind);
			// Une seule garde reconnaît la paroi.
			expect(gardes.filter((g) => g(paroi))).toEqual([garde]);
		}
	});

	it("ignore un _kind fourni en entrée", () => {
		const result = parseWith(["enveloppe", "portes", 0], { _kind: "mur" });
		expectValid(result);
		if (!result.success) throw result.error;
		expect(result.data.enveloppe.portes[0]!._kind).toBe("porte");
	});
});

describe("Ponts thermiques", () => {
	const enveloppe = () => {
		const result = tryParse(DIAGNOSTIC);
		if (!result.success) throw result.error;
		return result.data.enveloppe;
	};

	/** Une garde par variante, dans l'ordre des ponts thermiques de la fixture. */
	const gardes = [
		isPontThermiquePlancherBasMur,
		isPontThermiquePlancherHautMur,
		isPontThermiqueBaieMur,
		isPontThermiquePorteMur,
		isPontThermiqueRefendMur,
		isPontThermiquePlancherIntermediaireMur,
		isPontThermiqueAutre,
	];

	it("la fixture couvre chaque variante", () => {
		expect(
			enveloppe()
				.ponts_thermiques.map(({ type }) => type)
				.sort(),
		).toEqual(Object.values(TypePontThermique).sort());
	});

	it("gardes de type", () => {
		const ponts = enveloppe().ponts_thermiques;
		// Une seule garde reconnaît le pont thermique.
		expect(ponts.map((pont) => gardes.filter((g) => g(pont)))).toEqual(
			gardes.map((garde) => [garde]),
		);
	});

	it("lie le mur et la paroi", () => {
		const { ponts_thermiques, murs, portes } = enveloppe();
		const porte = ponts_thermiques.find(isPontThermiquePorteMur);
		expect(porte?.mur).toBe(murs[1]);
		expect(porte?.paroi).toBe(portes[0]);
	});

	it.each([
		["refend", isPontThermiqueRefendMur],
		["plancher intermédiaire", isPontThermiquePlancherIntermediaireMur],
	])("lie le mur seul : %s", (_, garde) => {
		const { ponts_thermiques, murs } = enveloppe();
		expect(ponts_thermiques.find((pont) => garde(pont))).toMatchObject({
			mur: murs[0],
			paroi: null,
		});
	});

	it("rejette une paroi d'un autre type que celui du pont thermique", () => {
		const path = ["enveloppe", "ponts_thermiques", 0];
		expectIssue(
			parseWith(path, { reference_paroi: "plancher-haut" }),
			[...path, "reference_paroi"],
			MESSAGES.reference_inconnue,
		);
	});

	it("rejette un type de pont thermique inconnu", () => {
		const path = ["enveloppe", "ponts_thermiques", 0];
		expectStructureIssue(parseWith(path, { type: "mur_mur" }), path);
	});

	it.each([0, 1, 2, 3, 4, 5])(
		"accepte un kpt non renseigné si le mur est connu (variante %i)",
		(index) => {
			expectValid(
				parseWith(["enveloppe", "ponts_thermiques", index], { kpt: null }),
			);
		},
	);

	describe("Autre", () => {
		const AUTRE: Path = ["enveloppe", "ponts_thermiques", 6];

		it("n'est lié ni à un mur ni à une paroi", () => {
			const pont = enveloppe().ponts_thermiques.find(isPontThermiqueAutre);
			expect(pont).toEqual(DIAGNOSTIC.enveloppe.ponts_thermiques[6]);
			expect(pont).not.toHaveProperty("mur");
			expect(pont).not.toHaveProperty("paroi");
		});

		it("accepte un diagnostic dont aucun pont thermique n'est lié", () => {
			expectValid(
				parseWith(["enveloppe"], {
					ponts_thermiques: [DIAGNOSTIC.enveloppe.ponts_thermiques[6]],
				}),
			);
		});

		it.each([true, false])("accepte pont_thermique_partiel %s", (partiel) => {
			expectValid(parseWith(AUTRE, { pont_thermique_partiel: partiel }));
		});

		it("ignore une référence de mur ou de paroi", () => {
			const result = parseWith(AUTRE, {
				reference_mur: "inconnue",
				reference_paroi: "inconnue",
			});
			expectValid(result);
			if (!result.success) throw result.error;
			const pont = result.data.enveloppe.ponts_thermiques[6];
			expect(pont).not.toHaveProperty("reference_mur");
			expect(pont).not.toHaveProperty("reference_paroi");
		});

		// Sans paroi liée, aucune valeur forfaitaire ne peut être déterminée.
		it.each([
			["non renseigné", null],
			["absent", undefined],
			["nul", 0],
			["négatif", -0.1],
		])("rejette un kpt %s", (_, kpt) => {
			expectStructureIssue(parseWith(AUTRE, { kpt }), [...AUTRE, "kpt"]);
		});

		it("rejette un pont_thermique_partiel absent", () => {
			expectStructureIssue(
				parseWith(AUTRE, { pont_thermique_partiel: undefined }),
				[...AUTRE, "pont_thermique_partiel"],
			);
		});

		it("rejette une référence déjà utilisée par un autre pont thermique", () => {
			expectIssue(
				parseWith(AUTRE, { reference: "pt-refend" }),
				[...AUTRE, "reference"],
				MESSAGES.reference_dupliquee,
			);
		});
	});
});

describe("Enveloppe", () => {
	it("rejette une enveloppe sans niveau", () => {
		expectStructureIssue(parseWith(["enveloppe"], { niveaux: [] }), [
			"enveloppe",
			"niveaux",
		]);
	});

	it("accepte une même référence dans deux collections distinctes", () => {
		// L'unicité est contrôlée par collection, les liaisons étant typées.
		let value = patchAt(DIAGNOSTIC, ["enveloppe", "planchers_hauts", 0], {
			reference: "mur-exterieur",
		});
		value = patchAt(value, ["enveloppe", "ponts_thermiques", 1], {
			reference_paroi: "mur-exterieur",
		});
		expectValid(tryParse(value));
	});
});

describe("Planchers hauts", () => {
	const PLANCHER_HAUT: Path = ["enveloppe", "planchers_hauts", 0];

	it("accepte un plancher haut de type inconnu", () => {
		expectValid(parseWith(PLANCHER_HAUT, { type: null }));
	});
});

describe("Double fenêtre", () => {
	it("accepte deux baies qui se référencent mutuellement", () => {
		expectValid(tryParse(DIAGNOSTIC));
	});

	it("rejette une baie qui se référence elle-même", () => {
		expectIssue(
			parseWith(POSITION_BAIE, { reference_baie: "fenetre-sud" }),
			[...POSITION_BAIE, "reference_baie"],
			"baie référencée par elle-même",
		);
	});

	it("rejette une référence non réciproque", () => {
		// La seconde baie ne référence plus la première.
		expectIssue(
			parseWith(["enveloppe", "baies", 1, "position"], {
				reference_baie: null,
			}),
			[...POSITION_BAIE, "reference_baie"],
			"baie référencée sans référence en retour",
		);
	});
});

describe("Baies de local non chauffé", () => {
	it("gardes de type", () => {
		const result = tryParse(DIAGNOSTIC_COMPLET);
		if (!result.success) throw result.error;
		const [briqueVerre, polycarbonate, vitree] =
			result.data.enveloppe.locaux_non_chauffes[1]!.baies;
		expect(lnc.isBriqueVerre(briqueVerre!)).toBe(true);
		expect(lnc.isPolycarbonate(polycarbonate!)).toBe(true);
		expect(lnc.isAutreBaie(vitree!)).toBe(true);
		expect(lnc.isAutreBaie(briqueVerre!)).toBe(false);
	});

	it("rejette une baie horizontale inclinée", () => {
		const path = [
			"enveloppe",
			"locaux_non_chauffes",
			1,
			"baies",
			0,
			"position",
		];
		expectStructureIssue(
			tryParse(
				patchAt(DIAGNOSTIC_COMPLET, path, { orientation: "horizontale" }),
			),
			path,
		);
	});
});
