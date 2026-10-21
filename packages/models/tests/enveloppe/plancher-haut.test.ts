import { describe, expect, it } from "vitest";

import {
	PlancherHaut,
	PlancherHautPerformance,
} from "../../src/enveloppe/plancher-haut/types.js";

import {
	PLANCHER_HAUT,
	PLANCHER_HAUT_LNC,
	withPerformance,
} from "./plancher-haut.fixtures.js";
import { expectCustomIssue } from "./utils.js";

describe("Fixtures valides", () => {
	it("PLANCHER_HAUT valide PlancherHaut", () => {
		expect(PlancherHaut.safeParse(PLANCHER_HAUT).success).toBe(true);
		expect(
			PlancherHautPerformance.safeParse(withPerformance(PLANCHER_HAUT)).success,
		).toBe(true);
	});
	it("PLANCHER_HAUT_LNC valide PlancherHaut", () => {
		expect(PlancherHaut.safeParse(PLANCHER_HAUT_LNC).success).toBe(true);
		expect(
			PlancherHautPerformance.safeParse(withPerformance(PLANCHER_HAUT_LNC))
				.success,
		).toBe(true);
	});
});

describe("Règles métier", () => {
	describe("annee_renovation >= annee_construction", () => {
		it("rejette une rénovation antérieure à la construction", () => {
			const value = { ...PLANCHER_HAUT, annee_renovation: 1989 };
			expectCustomIssue(PlancherHaut.safeParse(value), ["annee_renovation"]);
			expectCustomIssue(
				PlancherHautPerformance.safeParse(withPerformance(value)),
				["annee_renovation"],
			);
		});
		it("accepte une rénovation l'année de construction (cas limite)", () => {
			const value = { ...PLANCHER_HAUT, annee_renovation: 1990 };
			expect(PlancherHaut.safeParse(value).success).toBe(true);
		});
	});

	describe("isolation.annee_installation >= annee_construction", () => {
		it("rejette une isolation antérieure à la construction", () => {
			const value = {
				...PLANCHER_HAUT,
				isolation: { ...PLANCHER_HAUT.isolation, annee_installation: 1989 },
			} as PlancherHaut;
			expectCustomIssue(PlancherHaut.safeParse(value), [
				"isolation",
				"annee_installation",
			]);
			expectCustomIssue(
				PlancherHautPerformance.safeParse(withPerformance(value)),
				["isolation", "annee_installation"],
			);
		});
		it("accepte une isolation l'année de construction (cas limite)", () => {
			const value = {
				...PLANCHER_HAUT,
				isolation: { ...PLANCHER_HAUT.isolation, annee_installation: 1990 },
			} as PlancherHaut;
			expect(PlancherHaut.safeParse(value).success).toBe(true);
		});
	});
});
