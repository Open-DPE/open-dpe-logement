import { describe, expect, it } from "vitest";
import { parseDiagnostic } from "../../src/diagnostic/diagnostic.js";
import { DIAGNOSTIC } from "../diagnostic/diagnostic.fixtures.js";
import { GENERATEURS } from "../diagnostic/generateurs.fixtures.js";
import { expectIssue, expectStructureIssue, expectValid } from "../helpers.js";

/** Diagnostic avec une installation de refroidissement sur le générateur donné. */
const withRefroidissement = (
	reference_generateur: string,
	...generateurs: Record<string, unknown>[]
) =>
	parseDiagnostic({
		...DIAGNOSTIC,
		generateurs: [...DIAGNOSTIC.generateurs, ...generateurs],
		refroidissement: {
			installations: [
				{
					reference: "climatisation",
					description: "",
					surface: 40,
					systemes: [
						{ reference: "systeme", description: "", reference_generateur },
					],
				},
			],
		},
	});

const SYSTEME = ["refroidissement", "installations", 0, "systemes", 0];

describe("Refroidissement", () => {
	it.each([
		["un climatiseur", GENERATEURS.climatiseur],
		["une PAC air/air", GENERATEURS.pac_air_air],
	])("accepte un système sur %s", (_, generateur) => {
		const result = withRefroidissement(generateur.reference, generateur);
		expectValid(result);
		if (result.success) {
			const systeme =
				result.data.refroidissement.installations[0]!.systemes[0]!;
			expect(systeme.generateur.reference).toBe(generateur.reference);
			// Le générateur, référencé, est conservé.
			expect(result.data.generateurs).toContain(systeme.generateur);
		}
	});

	it("rejette un générateur inexistant", () => {
		expectIssue(
			withRefroidissement("inconnu"),
			[...SYSTEME, "reference_generateur"],
			"NOT_FOUND",
		);
	});

	it("rejette un générateur sans usage refroidissement", () => {
		expectIssue(
			withRefroidissement("chaudiere"),
			[...SYSTEME, "reference_generateur"],
			"UNPROCESSABLE",
		);
	});

	it("rejette une installation sans système", () => {
		const result = parseDiagnostic({
			...DIAGNOSTIC,
			refroidissement: {
				installations: [
					{
						reference: "climatisation",
						description: "",
						surface: 40,
						systemes: [],
					},
				],
			},
		});
		expectStructureIssue(result, [
			"refroidissement",
			"installations",
			0,
			"systemes",
		]);
	});
});
