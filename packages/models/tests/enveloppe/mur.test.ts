import { describe, expect, it } from "vitest";

import {
	Composant,
	Mur,
	MurPerformance,
} from "../../src/enveloppe/mur/types.js";

import { COMPOSANT, MUR, MUR_LNC, withPerformance } from "./mur.fixtures.js";
import { expectCustomIssue } from "./utils.js";

describe("Fixtures valides", () => {
	it("COMPOSANT valide Composant", () => {
		expect(Composant.safeParse(COMPOSANT).success).toBe(true);
	});
	it("MUR valide Mur", () => {
		expect(Mur.safeParse(MUR).success).toBe(true);
		expect(MurPerformance.safeParse(withPerformance(MUR)).success).toBe(true);
	});
	it("MUR_LNC valide Mur", () => {
		expect(Mur.safeParse(MUR_LNC).success).toBe(true);
		expect(MurPerformance.safeParse(withPerformance(MUR_LNC)).success).toBe(
			true,
		);
	});
});

describe("Règles métier", () => {
	describe("annee_renovation >= annee_construction", () => {
		it("rejette une rénovation antérieure à la construction", () => {
			const value = { ...MUR, annee_renovation: 1989 };
			expectCustomIssue(Mur.safeParse(value), ["annee_renovation"]);
			expectCustomIssue(MurPerformance.safeParse(withPerformance(value)), [
				"annee_renovation",
			]);
		});
		it("accepte une rénovation l'année de construction (cas limite)", () => {
			const value = { ...MUR, annee_renovation: 1990 };
			expect(Mur.safeParse(value).success).toBe(true);
		});
	});

	describe("isolation.annee_installation >= annee_construction", () => {
		it("rejette une isolation antérieure à la construction", () => {
			const value = {
				...MUR,
				isolation: { ...MUR.isolation, annee_installation: 1989 },
			} as Mur;
			expectCustomIssue(Mur.safeParse(value), [
				"isolation",
				"annee_installation",
			]);
			expectCustomIssue(MurPerformance.safeParse(withPerformance(value)), [
				"isolation",
				"annee_installation",
			]);
		});
		it("accepte une isolation l'année de construction (cas limite)", () => {
			const value = {
				...MUR,
				isolation: { ...MUR.isolation, annee_installation: 1990 },
			} as Mur;
			expect(Mur.safeParse(value).success).toBe(true);
		});
	});
});
