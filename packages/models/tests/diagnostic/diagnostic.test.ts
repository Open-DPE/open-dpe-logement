import { describe, expect, it } from "vitest";

import {
	Diagnostic,
	DiagnosticInput,
	DiagnosticPerformance,
} from "../../src/diagnostic/types.js";

import { expectCustomIssue } from "../enveloppe/utils.js";

import {
	ANNEE_CONSTRUCTION,
	ANNEE_ETABLISSEMENT,
	DIAGNOSTIC,
	DIAGNOSTIC_PERFORMANCE,
	patchAt,
} from "./diagnostic.fixtures.js";

/**
 * Les règles d'années sont rejouées sur `Diagnostic` et `DiagnosticPerformance`.
 */
const SCHEMAS = [
	{ name: "Diagnostic", schema: Diagnostic, fixture: DIAGNOSTIC },
	{
		name: "DiagnosticPerformance",
		schema: DiagnosticPerformance,
		fixture: DIAGNOSTIC_PERFORMANCE,
	},
] as const;

/** Parois soumises aux règles sur `annee_construction` / `annee_renovation`. */
const PAROIS: (string | number)[][] = [
	["enveloppe", "murs", 0],
	["enveloppe", "planchers_bas", 0],
	["enveloppe", "planchers_hauts", 0],
];

/** Équipements soumis aux règles sur `annee_installation`. */
const EQUIPEMENTS: (string | number)[][] = [
	["enveloppe", "baies", 0],
	["enveloppe", "portes", 0],
	["chauffage", "generateurs", 0],
	["ecs", "generateurs", 0],
	["refroidissement", "generateurs", 0],
	["ventilation", "installations", 0],
];

/** Vérifie qu'aucune issue ne porte sur le chemin donné. */
function expectNoIssueAt(
	result: { error?: { issues: readonly { path: PropertyKey[] }[] } },
	path: PropertyKey[],
) {
	const paths = (result.error?.issues ?? []).map((i) => i.path.join("."));
	expect(paths).not.toContain(path.join("."));
}

describe("Fixtures valides", () => {
	for (const { name, schema, fixture } of SCHEMAS) {
		it(`DIAGNOSTIC valide ${name}`, () => {
			expect(schema.safeParse(fixture).success).toBe(true);
		});
	}
});

describe("Règles métier", () => {
	for (const { name, schema, fixture } of SCHEMAS) {
		describe(name, () => {
			for (const path of PAROIS) {
				for (const field of ["annee_construction", "annee_renovation"]) {
					const target = [...path, field];
					// Les deux années sont alignées pour ne pas déclencher la règle
					// propre à la paroi (rénovation antérieure à la construction).
					it(`${target.join(".")} antérieure au bâtiment`, () => {
						const value = patchAt(fixture, path, {
							annee_construction: ANNEE_CONSTRUCTION - 1,
							annee_renovation: ANNEE_CONSTRUCTION - 1,
						});
						expectCustomIssue(schema.safeParse(value), target);
					});
					it(`${target.join(".")} postérieure au diagnostic`, () => {
						const value = patchAt(fixture, path, {
							annee_construction: ANNEE_ETABLISSEMENT + 1,
							annee_renovation: ANNEE_ETABLISSEMENT + 1,
						});
						expectCustomIssue(schema.safeParse(value), target);
					});
					it(`${target.join(".")} aux bornes`, () => {
						for (const annee of [ANNEE_CONSTRUCTION, ANNEE_ETABLISSEMENT]) {
							const value = patchAt(fixture, path, {
								annee_construction: annee,
								annee_renovation: annee,
							});
							expectNoIssueAt(schema.safeParse(value), target);
						}
					});
				}
			}

			for (const path of EQUIPEMENTS) {
				const target = [...path, "annee_installation"];
				it(`${target.join(".")} antérieure au bâtiment`, () => {
					const value = patchAt(fixture, path, {
						annee_installation: ANNEE_CONSTRUCTION - 1,
					});
					expectCustomIssue(schema.safeParse(value), target);
				});
				it(`${target.join(".")} postérieure au diagnostic`, () => {
					const value = patchAt(fixture, path, {
						annee_installation: ANNEE_ETABLISSEMENT + 1,
					});
					expectCustomIssue(schema.safeParse(value), target);
				});
				it(`${target.join(".")} aux bornes`, () => {
					for (const annee of [ANNEE_CONSTRUCTION, ANNEE_ETABLISSEMENT]) {
						const value = patchAt(fixture, path, {
							annee_installation: annee,
						});
						expectNoIssueAt(schema.safeParse(value), target);
					}
				});
			}
		});
	}
});

describe("DiagnosticInput", () => {
	it("génère id et date", () => {
		const { id: _id, date: _date, ...input } = DIAGNOSTIC;
		const result = DiagnosticInput.safeParse(input);
		expect(result.success).toBe(true);
		expect(result.data?.id).not.toBe(DIAGNOSTIC.id);
	});
});
