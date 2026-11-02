import { describe, expect, it } from "vitest";
import { parseDiagnostic } from "../../src/diagnostic/diagnostic.js";
import {
	ANNEE_CONSTRUCTION,
	ANNEE_ETABLISSEMENT,
	DIAGNOSTIC,
	patchAt,
} from "./diagnostic.fixtures.js";
import {
	type Path,
	expectIssue,
	expectNoIssueAt,
	issuesOf,
} from "../helpers.js";

describe("Fixture valide", () => {
	it("DIAGNOSTIC est valide", () => {
		const result = parseDiagnostic(DIAGNOSTIC);
		expect(issuesOf(result)).toEqual([]);
		expect(result.success).toBe(true);
	});

	it("les références sont liées aux entités normalisées", () => {
		const result = parseDiagnostic(DIAGNOSTIC);
		if (!result.success) throw result.error;
		const { enveloppe, chauffage, ecs, generateurs } = result.data;

		expect(enveloppe.murs[1]!.position.local_non_chauffe).toBe(
			enveloppe.locaux_non_chauffes[0],
		);
		expect(enveloppe.ponts_thermiques[0]!.mur).toBe(enveloppe.murs[0]);
		expect(enveloppe.ponts_thermiques[0]!.paroi).toBe(
			enveloppe.planchers_bas[0],
		);

		const systeme = chauffage.installations[0]!.systemes[0]!;
		expect(systeme.generateur).toBe(generateurs[0]);
		expect(systeme.reseau?.emissions[0]!.emetteur).toBe(chauffage.emetteurs[0]);
		expect(ecs.installations[0]!.systemes[0]!.generateur).toBe(generateurs[1]);
	});
});

describe("Règles d'années", () => {
	describe("Bâtiment", () => {
		it("annee_construction postérieure au diagnostic", () => {
			const value = patchAt(DIAGNOSTIC, ["batiment"], {
				annee_construction: ANNEE_ETABLISSEMENT + 1,
			});
			expectIssue(
				parseDiagnostic(value),
				["batiment", "annee_construction"],
				"UNPROCESSABLE",
			);
		});
		it("annee_renovation antérieure à la construction", () => {
			const value = patchAt(DIAGNOSTIC, ["batiment"], {
				annee_renovation: ANNEE_CONSTRUCTION - 1,
			});
			expectIssue(
				parseDiagnostic(value),
				["batiment", "annee_renovation"],
				"UNPROCESSABLE",
			);
		});
		it("annee_renovation postérieure au diagnostic", () => {
			const value = patchAt(DIAGNOSTIC, ["batiment"], {
				annee_renovation: ANNEE_ETABLISSEMENT + 1,
			});
			expectIssue(
				parseDiagnostic(value),
				["batiment", "annee_renovation"],
				"UNPROCESSABLE",
			);
		});
	});

	/** Parois soumises aux règles sur `annee_construction` et `annee_renovation`. */
	const PAROIS: Path[] = [
		["enveloppe", "murs", 0],
		["enveloppe", "planchers_bas", 0],
		["enveloppe", "planchers_hauts", 0],
	];

	for (const path of PAROIS) {
		describe(path.join("."), () => {
			const target = [...path, "annee_construction"];

			it("annee_construction antérieure au bâtiment", () => {
				const value = patchAt(DIAGNOSTIC, path, {
					annee_construction: ANNEE_CONSTRUCTION - 1,
				});
				expectIssue(parseDiagnostic(value), target, "UNPROCESSABLE");
			});
			it("annee_construction postérieure au diagnostic", () => {
				const value = patchAt(DIAGNOSTIC, path, {
					annee_construction: ANNEE_ETABLISSEMENT + 1,
				});
				expectIssue(parseDiagnostic(value), target, "UNPROCESSABLE");
			});
			it("annee_construction aux bornes", () => {
				for (const annee of [ANNEE_CONSTRUCTION, ANNEE_ETABLISSEMENT]) {
					const value = patchAt(DIAGNOSTIC, path, {
						annee_construction: annee,
					});
					expectNoIssueAt(parseDiagnostic(value), target);
				}
			});
			it("annee_renovation antérieure à la construction de la paroi", () => {
				const value = patchAt(DIAGNOSTIC, path, {
					annee_construction: 2000,
					annee_renovation: 1999,
				});
				expectIssue(
					parseDiagnostic(value),
					[...path, "annee_renovation"],
					"UNPROCESSABLE",
				);
			});
		});
	}

	describe("enveloppe.murs.0.isolation", () => {
		const path: Path = ["enveloppe", "murs", 0, "isolation"];
		const target = [...path, "annee_installation"];

		it("annee_installation antérieure au bâtiment", () => {
			const value = patchAt(DIAGNOSTIC, path, {
				annee_installation: ANNEE_CONSTRUCTION - 1,
			});
			expectIssue(parseDiagnostic(value), target, "UNPROCESSABLE");
		});
		it("annee_installation antérieure à la construction du mur", () => {
			let value = patchAt(DIAGNOSTIC, ["enveloppe", "murs", 0], {
				annee_construction: 2000,
			});
			value = patchAt(value, path, { annee_installation: 1999 });
			expectIssue(parseDiagnostic(value), target, "UNPROCESSABLE");
		});
		it("annee_installation postérieure au diagnostic", () => {
			const value = patchAt(DIAGNOSTIC, path, {
				annee_installation: ANNEE_ETABLISSEMENT + 1,
			});
			expectIssue(parseDiagnostic(value), target, "UNPROCESSABLE");
		});
	});

	/**
	 * Équipements soumis aux règles sur `annee_installation` : chemin de
	 * l'entité, correctif appliqué et chemin de l'issue attendue.
	 */
	type Equipement = {
		path: Path;
		patch: (annee: number) => Record<string, unknown>;
		target: Path;
	};

	const anneeInstallation = (path: Path): Equipement => ({
		path,
		patch: (annee) => ({ annee_installation: annee }),
		target: [...path, "annee_installation"],
	});

	const EQUIPEMENTS: Equipement[] = [
		anneeInstallation(["enveloppe", "baies", 0]),
		anneeInstallation(["enveloppe", "portes", 0]),
		anneeInstallation(["chauffage", "emetteurs", 0]),
		anneeInstallation(["ventilation", "installations", 0]),
		{
			path: ["ecs", "installations", 0],
			patch: (annee) => ({
				solaire_thermique: {
					usage: "ecs",
					annee_installation: annee,
					fecs: null,
				},
			}),
			target: [
				"ecs",
				"installations",
				0,
				"solaire_thermique",
				"annee_installation",
			],
		},
	];

	for (const { path, patch, target } of EQUIPEMENTS) {
		describe(target.join("."), () => {
			it("antérieure au bâtiment", () => {
				const value = patchAt(DIAGNOSTIC, path, patch(ANNEE_CONSTRUCTION - 1));
				expectIssue(parseDiagnostic(value), target, "UNPROCESSABLE");
			});
			it("postérieure au diagnostic", () => {
				const value = patchAt(DIAGNOSTIC, path, patch(ANNEE_ETABLISSEMENT + 1));
				expectIssue(parseDiagnostic(value), target, "UNPROCESSABLE");
			});
			it("aux bornes", () => {
				for (const annee of [ANNEE_CONSTRUCTION, ANNEE_ETABLISSEMENT]) {
					const value = patchAt(DIAGNOSTIC, path, patch(annee));
					expect(parseDiagnostic(value).success).toBe(true);
				}
			});
		});
	}
});

describe("Références", () => {
	/** Références inconnues : chemin de l'entité, propriété à corrompre. */
	const INCONNUES: { path: Path; field: string; target?: Path }[] = [
		{
			path: ["enveloppe", "murs", 1, "position"],
			field: "reference_local_non_chauffe",
		},
		{ path: ["enveloppe", "baies", 0, "position"], field: "reference_baie" },
		{ path: ["enveloppe", "ponts_thermiques", 0], field: "reference_mur" },
		{ path: ["enveloppe", "ponts_thermiques", 0], field: "reference_paroi" },
		{
			path: ["chauffage", "installations", 0, "systemes", 0],
			field: "reference_generateur",
		},
		{
			path: [
				"chauffage",
				"installations",
				0,
				"systemes",
				0,
				"reseau",
				"emissions",
				0,
			],
			field: "reference_emetteur",
		},
		{
			path: ["ecs", "installations", 0, "systemes", 0],
			field: "reference_generateur",
		},
	];

	for (const { path, field } of INCONNUES) {
		it(`${[...path, field].join(".")} inconnue`, () => {
			const value = patchAt(DIAGNOSTIC, path, { [field]: "inconnue" });
			expectIssue(parseDiagnostic(value), [...path, field], "NOT_FOUND");
		});
	}

	it("générateur de chauffage référencé par un système ECS", () => {
		const path = ["ecs", "installations", 0, "systemes", 0];
		const value = patchAt(DIAGNOSTIC, path, {
			reference_generateur: "chaudiere",
		});
		expectIssue(
			parseDiagnostic(value),
			[...path, "reference_generateur"],
			"UNPROCESSABLE",
		);
	});

	it("référence dupliquée", () => {
		const value = patchAt(DIAGNOSTIC, ["enveloppe", "murs", 1], {
			reference: "mur-exterieur",
		});
		expectIssue(
			parseDiagnostic(value),
			["enveloppe", "murs", 1, "reference"],
			"UNPROCESSABLE",
		);
	});

	it("ponts thermiques non liés si une paroi est en échec", () => {
		const value = patchAt(DIAGNOSTIC, ["enveloppe", "murs", 1, "position"], {
			reference_local_non_chauffe: "inconnue",
		});
		// Le pont `porte_mur` référence le mur en échec : aucune issue en double.
		expect(issuesOf(parseDiagnostic(value))).toEqual([
			"NOT_FOUND diagnostic.enveloppe.murs.1.position.reference_local_non_chauffe",
		]);
	});
});

describe("Collecte des issues", () => {
	it("toutes les issues sont remontées en une passe", () => {
		let value = patchAt(DIAGNOSTIC, ["enveloppe", "ponts_thermiques", 4], {
			reference_mur: "inconnue",
		});
		value = patchAt(value, ["chauffage", "installations", 0, "systemes", 0], {
			reference_generateur: "chauffe-eau",
		});
		value = patchAt(value, ["ventilation", "installations", 0], {
			annee_installation: ANNEE_CONSTRUCTION - 1,
		});
		expect(issuesOf(parseDiagnostic(value)).sort()).toEqual(
			[
				"NOT_FOUND diagnostic.enveloppe.ponts_thermiques.4.reference_mur",
				"UNPROCESSABLE diagnostic.chauffage.installations.0.systemes.0.reference_generateur",
				"UNPROCESSABLE diagnostic.ventilation.installations.0.annee_installation",
			].sort(),
		);
	});
});
