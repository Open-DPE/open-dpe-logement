import { describe, expect, it } from "vitest";
import { parseDiagnostic } from "../../src/diagnostic/diagnostic.js";
import {
	isBaieBriqueVerre,
	isBaieFenetre,
	isBaiePolycarbonate,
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
	isPontThermiqueBaieMur,
	isPontThermiquePlancherBasMur,
	isPontThermiquePlancherHautMur,
	isPontThermiquePlancherIntermediaireMur,
	isPontThermiquePorteMur,
	isPontThermiqueRefendMur,
} from "../../src/enveloppe/enveloppe.pont-thermique.js";
import { DIAGNOSTIC, patchAt } from "../diagnostic/diagnostic.fixtures.js";
import {
	expectIssue,
	expectStructureIssue,
	expectValid,
	parseWith,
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
		["vitrage inconnu", { type: null }],
	])("accepte une fenêtre en %s", (_, vitrage) => {
		expectValid(parseWith(BAIE, { vitrage }));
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
			"NOT_FOUND",
		);
	});

	it("gardes de type", () => {
		const result = parseDiagnostic(DIAGNOSTIC);
		if (!result.success) throw result.error;
		const baie = result.data.enveloppe.baies[0]!;
		expect(isBaieFenetre(baie)).toBe(true);
		expect(isBaieBriqueVerre(baie)).toBe(false);
		expect(isBaiePolycarbonate(baie)).toBe(false);
	});
});

describe("Masques", () => {
	const MASQUES = [
		{
			masque: { description: "", type: "homogene", hauteur: 20 },
			gardes: [isMasqueLointain, isMasqueLointainHomogene],
		},
		{
			masque: {
				description: "",
				type: "non_homogene",
				hauteur: 20,
				secteur: "central_sud",
			},
			gardes: [isMasqueLointain, isMasqueLointainNonHomogene],
		},
		{
			masque: { description: "", type: "paroi_laterale_avec_obstacle_au_sud" },
			gardes: [isMasqueProche, isMasqueProcheParoiLaterale],
		},
		{
			masque: { description: "", type: "fond_et_flanc_loggias", profondeur: 1 },
			gardes: [isMasqueProche, isMasqueProcheFondBalconOuLoggias],
		},
		{
			masque: { description: "", type: "balcon_ou_auvent", profondeur: 1.5 },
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
		expectStructureIssue(parseDiagnostic(value), [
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
		["de type inconnu", { etat: true, type: null }],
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

	it("accepte un local sans paroi avec une baie", () => {
		expectValid(parseWith(LOCAL, { parois: [], baies: [BAIE_LNC] }));
	});

	it("rejette un local sans paroi ni baie", () => {
		expectIssue(parseWith(LOCAL, { parois: [] }), LOCAL, "UNPROCESSABLE");
	});
});

describe("Ponts thermiques", () => {
	it("gardes de type", () => {
		const result = parseDiagnostic(DIAGNOSTIC);
		if (!result.success) throw result.error;
		const [pb, ph, baie, porte, refend, intermediaire] =
			result.data.enveloppe.ponts_thermiques;
		expect(isPontThermiquePlancherBasMur(pb!)).toBe(true);
		expect(isPontThermiquePlancherHautMur(ph!)).toBe(true);
		expect(isPontThermiqueBaieMur(baie!)).toBe(true);
		expect(isPontThermiquePorteMur(porte!)).toBe(true);
		expect(isPontThermiqueRefendMur(refend!)).toBe(true);
		expect(isPontThermiquePlancherIntermediaireMur(intermediaire!)).toBe(true);
		expect(refend!.paroi).toBeNull();
		expect(porte!.paroi).toBe(result.data.enveloppe.portes[0]);
	});

	it("rejette une paroi d'un autre type que celui du pont thermique", () => {
		const path = ["enveloppe", "ponts_thermiques", 0];
		expectIssue(
			parseWith(path, { reference_paroi: "plancher-haut" }),
			[...path, "reference_paroi"],
			"NOT_FOUND",
		);
	});

	it("rejette un type de pont thermique inconnu", () => {
		const path = ["enveloppe", "ponts_thermiques", 0];
		expectStructureIssue(parseWith(path, { type: "mur_mur" }), path);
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
		expectValid(parseDiagnostic(value));
	});
});
