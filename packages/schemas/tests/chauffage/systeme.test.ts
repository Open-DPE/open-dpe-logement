import { describe, expect, it } from "vitest";

import { TypeChauffage } from "../../src/chauffage/enums.js";
import { TypeDistribution } from "../../src/chauffage/systeme/enums.js";

import {
	Systeme,
	SystemeCentral,
	SystemeDivise,
	SystemePerformance,
	Reseau,
	ReseauHydraulique,
	ReseauAeraulique,
} from "../../src/chauffage/systeme/types.js";

import {
	isSystemeCentral,
	isSystemeDivise,
	isReseauHydraulique,
	isReseauAeraulique,
} from "../../src/chauffage/systeme/guards.js";

import {
	RESEAU_HYDRAULIQUE,
	RESEAU_AERAULIQUE,
	SYSTEME_CENTRAL_HYDRAULIQUE,
	SYSTEME_CENTRAL_AERAULIQUE,
	SYSTEME_DIVISE,
	withPerformance,
} from "./systeme.fixtures.js";

describe("Fixtures valides", () => {
	it("RESEAU_HYDRAULIQUE valide ReseauHydraulique et Reseau", () => {
		expect(ReseauHydraulique.safeParse(RESEAU_HYDRAULIQUE).success).toBe(true);
		expect(Reseau.safeParse(RESEAU_HYDRAULIQUE).success).toBe(true);
	});
	it("RESEAU_AERAULIQUE valide ReseauAeraulique et Reseau", () => {
		expect(ReseauAeraulique.safeParse(RESEAU_AERAULIQUE).success).toBe(true);
		expect(Reseau.safeParse(RESEAU_AERAULIQUE).success).toBe(true);
	});
	it("SYSTEME_CENTRAL_HYDRAULIQUE valide SystemeCentral", () => {
		const fixture = SYSTEME_CENTRAL_HYDRAULIQUE;
		expect(SystemeCentral.safeParse(fixture).success).toBe(true);
		expect(Systeme.safeParse(fixture).success).toBe(true);
		expect(SystemePerformance.safeParse(withPerformance(fixture)).success).toBe(
			true,
		);
	});
	it("SYSTEME_CENTRAL_AERAULIQUE valide SystemeCentral", () => {
		const fixture = SYSTEME_CENTRAL_AERAULIQUE;
		expect(SystemeCentral.safeParse(fixture).success).toBe(true);
		expect(Systeme.safeParse(fixture).success).toBe(true);
		expect(SystemePerformance.safeParse(withPerformance(fixture)).success).toBe(
			true,
		);
	});
	it("SYSTEME_DIVISE valide SystemeDivise", () => {
		expect(SystemeDivise.safeParse(SYSTEME_DIVISE).success).toBe(true);
	});
	it("SYSTEME_DIVISE valide Systeme et SystemePerformance", () => {
		expect(Systeme.safeParse(SYSTEME_DIVISE).success).toBe(true);
		expect(
			SystemePerformance.safeParse(withPerformance(SYSTEME_DIVISE)).success,
		).toBe(true);
	});
});

describe("Guards", () => {
	it("isSystemeCentral", () => {
		expect(isSystemeCentral(SYSTEME_CENTRAL_HYDRAULIQUE)).toBe(true);
		expect(isSystemeCentral(SYSTEME_CENTRAL_AERAULIQUE)).toBe(true);
		expect(isSystemeCentral(SYSTEME_DIVISE)).toBe(false);
	});
	it("isSystemeDivise", () => {
		expect(isSystemeDivise(SYSTEME_DIVISE)).toBe(true);
		expect(isSystemeDivise(SYSTEME_CENTRAL_HYDRAULIQUE)).toBe(false);
		expect(isSystemeDivise(SYSTEME_CENTRAL_AERAULIQUE)).toBe(false);
	});
	it("isSystemeCentral / isSystemeDivise partitionnent TypeChauffage", () => {
		for (const type of TypeChauffage.options) {
			const value = { ...SYSTEME_DIVISE, type } as Systeme;
			expect(isSystemeCentral(value), type).toBe(type === "central");
			expect(isSystemeDivise(value), type).toBe(type === "divise");
		}
	});
	it("isReseauHydraulique", () => {
		expect(isReseauHydraulique(RESEAU_HYDRAULIQUE)).toBe(true);
		expect(isReseauHydraulique(RESEAU_AERAULIQUE)).toBe(false);
	});
	it("isReseauAeraulique", () => {
		expect(isReseauAeraulique(RESEAU_AERAULIQUE)).toBe(true);
		expect(isReseauAeraulique(RESEAU_HYDRAULIQUE)).toBe(false);
	});
	it("isReseauHydraulique / isReseauAeraulique partitionnent TypeDistribution", () => {
		for (const type_distribution of TypeDistribution.options) {
			const value = { ...RESEAU_AERAULIQUE, type_distribution } as Reseau;
			expect(isReseauHydraulique(value), type_distribution).toBe(
				type_distribution === "hydraulique",
			);
			expect(isReseauAeraulique(value), type_distribution).toBe(
				type_distribution === "aeraulique",
			);
		}
	});
});
