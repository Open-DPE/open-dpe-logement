import { describe, expect, it } from "vitest";
import { parseDiagnostic } from "../../src/diagnostic/diagnostic.js";
import { isImmeuble, isMaison } from "../../src/batiment/batiment.js";
import { DIAGNOSTIC, patchAt } from "../diagnostic/diagnostic.fixtures.js";
import { expectStructureIssue, expectValid, parseWith } from "../helpers.js";

const APPARTEMENT = {
	description: "Appartement visité",
	surface_habitable: 60,
	hauteur_sous_plafond: 2.5,
	position: "etage_intermediaire",
	typologie: "T3",
};

const IMMEUBLE = {
	type: "immeuble",
	logements: 12,
	appartements_visites: [APPARTEMENT],
};

describe("Bâtiment", () => {
	it("accepte une maison", () => {
		const result = parseDiagnostic(DIAGNOSTIC);
		expectValid(result);
		if (result.success) {
			expect(isMaison(result.data.batiment)).toBe(true);
			expect(isImmeuble(result.data.batiment)).toBe(false);
		}
	});

	it("accepte un immeuble avec appartements visités", () => {
		const result = parseWith(["batiment"], IMMEUBLE);
		expectValid(result);
		if (result.success) expect(isImmeuble(result.data.batiment)).toBe(true);
	});

	it("rejette une maison de plus de deux logements", () => {
		expectStructureIssue(parseWith(["batiment"], { logements: 3 }), [
			"batiment",
			"logements",
		]);
	});

	it("rejette un immeuble de moins de trois logements", () => {
		expectStructureIssue(
			parseWith(["batiment"], { ...IMMEUBLE, logements: 2 }),
			["batiment", "logements"],
		);
	});

	it("rejette des appartements visités sur une maison", () => {
		expectStructureIssue(
			parseWith(["batiment"], { appartements_visites: [APPARTEMENT] }),
			["batiment", "appartements_visites"],
		);
	});

	it("rejette un code postal invalide", () => {
		const value = patchAt(DIAGNOSTIC, ["batiment", "adresse"], {
			code_postal: "7500",
		});
		expectStructureIssue(parseDiagnostic(value), [
			"batiment",
			"adresse",
			"code_postal",
		]);
	});

	it("rejette une typologie inconnue", () => {
		expectStructureIssue(
			parseWith(["batiment"], {
				...IMMEUBLE,
				appartements_visites: [{ ...APPARTEMENT, typologie: "T8" }],
			}),
			["batiment", "appartements_visites", 0, "typologie"],
		);
	});
});
