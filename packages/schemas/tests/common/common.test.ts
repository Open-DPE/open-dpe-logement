import { describe, expect, it } from "vitest";
import { Energie } from "../../src/common/enums.js";
import {
	isEnergieBois,
	isEnergieCombustion,
	isEnergieGaz,
} from "../../src/common/guards.js";

const ENERGIES = Energie.options;

/** Vérifie qu'un guard accepte exactement les énergies attendues. */
function expectGuard(guard: (value: Energie) => boolean, expected: Energie[]) {
	for (const energie of ENERGIES) {
		expect(guard(energie), energie).toBe(expected.includes(energie));
	}
}

describe("Guards", () => {
	it("isEnergieGaz", () => {
		expectGuard(isEnergieGaz, ["gaz_naturel", "gpl"]);
	});
	it("isEnergieBois", () => {
		expectGuard(isEnergieBois, [
			"bois_buche",
			"bois_plaquette",
			"bois_granule",
		]);
	});
	it("isEnergieCombustion", () => {
		expectGuard(isEnergieCombustion, [
			"gaz_naturel",
			"gpl",
			"fioul",
			"charbon",
			"bois_buche",
			"bois_plaquette",
			"bois_granule",
		]);
	});
});
