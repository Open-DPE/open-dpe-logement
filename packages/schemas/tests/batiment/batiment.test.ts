import { describe, expect, it } from "vitest";
import { isImmeuble, isMaison } from "../../src/batiment/batiment.js";
import { DIAGNOSTIC, patchAt } from "../diagnostic/diagnostic.fixtures.js";
import {
	expectIssue,
	expectStructureIssue,
	expectValid,
	parseWith,
	tryParse,
} from "../helpers.js";

const APPARTEMENT = {
	reference: "appartement-visite",
	description: "Appartement visité",
	surface_habitable: 60,
	hauteur_sous_plafond: 2.5,
	niveaux: 1,
	position: "etage_intermediaire",
	typologie: "T3",
};

const IMMEUBLE = {
	type: "immeuble",
	logements: 12,
	niveaux: 4,
	appartements_visites: [APPARTEMENT],
};

describe("Bâtiment", () => {
	it("accepte une maison", () => {
		const result = tryParse(DIAGNOSTIC);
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
		expectStructureIssue(tryParse(value), [
			"batiment",
			"adresse",
			"code_postal",
		]);
	});

	it("déduit le code département du code INSEE", () => {
		const result = parseWith(["batiment", "adresse"], { code_insee: "2A004" });
		expectValid(result);
		if (result.success)
			expect(result.data.batiment.adresse.code_departement).toBe("2A");
	});

	it("rejette un code INSEE sans département connu", () => {
		expectIssue(
			parseWith(["batiment", "adresse"], { code_insee: "00123" }),
			["batiment", "adresse", "code_insee"],
			"code INSEE hors des départements métropolitains",
		);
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
