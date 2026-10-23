import { describe, expect, it } from "vitest";
import { matches } from "../../src/tables/query.js";
import { NonApplicable } from "../../src/types/index.js";

const LIGNE = {
	type: ["chaudiere", "poele"],
	energie: "gaz",
	actif: true,
	pn: { gt: 10, lte: 20 },
	valeur: 1,
};

const SANS_BORNE = { gt: null, lte: null };

describe("matches", () => {
	it("critère omis (undefined) : ignoré", () => {
		expect(matches(LIGNE, { energie: undefined })).toBe(true);
	});

	it("critère sans colonne : ignoré", () => {
		expect(matches(LIGNE, { inconnu: "x" })).toBe(true);
	});

	it("valeur exacte", () => {
		expect(matches(LIGNE, { energie: "gaz" })).toBe(true);
		expect(matches(LIGNE, { energie: "fioul" })).toBe(false);
	});

	it("booléen", () => {
		expect(matches(LIGNE, { actif: true })).toBe(true);
		expect(matches(LIGNE, { actif: false })).toBe(false);
	});

	it("liste : la valeur doit en faire partie", () => {
		expect(matches(LIGNE, { type: "poele" })).toBe(true);
		expect(matches(LIGNE, { type: "insert" })).toBe(false);
	});

	it("plage : chaque borne renseignée est respectée", () => {
		expect(matches(LIGNE, { pn: 10 })).toBe(false);
		expect(matches(LIGNE, { pn: 15 })).toBe(true);
		expect(matches(LIGNE, { pn: 20 })).toBe(true);
		expect(matches(LIGNE, { pn: 21 })).toBe(false);
	});

	it("plage : borne vide ignorée", () => {
		expect(matches({ ...LIGNE, pn: { gt: null, lte: 20 } }, { pn: 1 })).toBe(
			true,
		);
	});

	it("plage : une valeur non numérique ne correspond pas", () => {
		expect(matches(LIGNE, { pn: "15" })).toBe(false);
	});

	it("cellule vide : joker pour une valeur", () => {
		expect(matches({ ...LIGNE, energie: null }, { energie: "fioul" })).toBe(
			true,
		);
		expect(matches({ ...LIGNE, pn: SANS_BORNE }, { pn: 1000 })).toBe(true);
	});

	it("NonApplicable / null : seules les cellules vides", () => {
		for (const vide of [NonApplicable, null]) {
			expect(matches(LIGNE, { energie: vide })).toBe(false);
			expect(matches({ ...LIGNE, energie: null }, { energie: vide })).toBe(
				true,
			);
			expect(matches(LIGNE, { pn: vide })).toBe(false);
			expect(matches({ ...LIGNE, pn: SANS_BORNE }, { pn: vide })).toBe(true);
		}
	});

	it("tous les critères doivent être satisfaits", () => {
		expect(matches(LIGNE, { energie: "gaz", type: "poele", pn: 15 })).toBe(
			true,
		);
		expect(matches(LIGNE, { energie: "gaz", type: "insert", pn: 15 })).toBe(
			false,
		);
	});
});
