import { describe, expect, it } from "vitest";

import {
	Batiment,
	BatimentPerformance,
	Maison,
	Immeuble,
} from "../../src/batiment/types.js";

import { isMaison, isImmeuble } from "../../src/batiment/guards.js";
import { MAISON, IMMEUBLE, withPerformance } from "./batiment.fixtures.js";

describe("Fixtures valides", () => {
	it("MAISON valide Maison", () => {
		expect(Maison.safeParse(MAISON).success).toBe(true);
		expect(Batiment.safeParse(MAISON).success).toBe(true);
		expect(BatimentPerformance.safeParse(withPerformance(MAISON)).success).toBe(
			true,
		);
	});
	it("IMMEUBLE valide Immeuble", () => {
		expect(Immeuble.safeParse(IMMEUBLE).success).toBe(true);
		expect(Batiment.safeParse(IMMEUBLE).success).toBe(true);
		expect(
			BatimentPerformance.safeParse(withPerformance(IMMEUBLE)).success,
		).toBe(true);
	});
});

describe("Guards", () => {
	it("isMaison", () => {
		expect(isMaison(MAISON)).toBe(true);
		expect(isMaison(IMMEUBLE)).toBe(false);
	});
	it("isImmeuble", () => {
		expect(isImmeuble(IMMEUBLE)).toBe(true);
		expect(isImmeuble(MAISON)).toBe(false);
	});
});
