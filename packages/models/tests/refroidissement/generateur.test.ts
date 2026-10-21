import { describe, expect, it } from "vitest";

import {
	Generateur,
	GenerateurPerformance,
	Pac,
	Climatiseur,
	ReseauFroid,
} from "../../src/refroidissement/generateur/types.js";

import {
	isPac,
	isClimatiseur,
	isReseauFroid,
} from "../../src/refroidissement/generateur/guards.js";

import {
	PAC,
	CLIMATISEUR,
	RESEAU_FROID,
	withPerformance,
} from "./generateur.fixtures.js";

describe("Fixtures valides", () => {
	it("PAC valide Pac", () => {
		expect(Pac.safeParse(PAC).success).toBe(true);
		expect(Generateur.safeParse(PAC).success).toBe(true);
		expect(GenerateurPerformance.safeParse(withPerformance(PAC)).success).toBe(
			true,
		);
	});
	it("CLIMATISEUR valide Climatiseur", () => {
		expect(Climatiseur.safeParse(CLIMATISEUR).success).toBe(true);
		expect(Generateur.safeParse(CLIMATISEUR).success).toBe(true);
		expect(
			GenerateurPerformance.safeParse(withPerformance(CLIMATISEUR)).success,
		).toBe(true);
	});
	it("RESEAU_FROID valide ReseauFroid", () => {
		expect(ReseauFroid.safeParse(RESEAU_FROID).success).toBe(true);
		expect(Generateur.safeParse(RESEAU_FROID).success).toBe(true);
		expect(
			GenerateurPerformance.safeParse(withPerformance(RESEAU_FROID)).success,
		).toBe(true);
	});
});

describe("Guards", () => {
	it("isPac", () => {
		expect(isPac(PAC)).toBe(true);
		expect(isPac(CLIMATISEUR)).toBe(false);
		expect(isPac(RESEAU_FROID)).toBe(false);
	});
	it("isPac accepte tous les types de PAC", () => {
		for (const type of Pac.shape.type.options) {
			expect(isPac({ ...PAC, type }), type).toBe(true);
		}
	});
	it("isClimatiseur", () => {
		expect(isClimatiseur(CLIMATISEUR)).toBe(true);
		expect(isClimatiseur(PAC)).toBe(false);
		expect(isClimatiseur(RESEAU_FROID)).toBe(false);
	});
	it("isReseauFroid", () => {
		expect(isReseauFroid(RESEAU_FROID)).toBe(true);
		expect(isReseauFroid(PAC)).toBe(false);
		expect(isReseauFroid(CLIMATISEUR)).toBe(false);
	});
});
