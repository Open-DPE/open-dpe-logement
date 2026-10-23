import { describe, expect, it } from "vitest";

import {
	Cascade,
	CascadePerformance,
} from "../../src/chauffage/cascade/types.js";
import { CASCADE, withPerformance } from "./cascade.fixtures.js";

describe("Fixtures valides", () => {
	it("CASCADE valide Cascade et CascadePerformance", () => {
		expect(Cascade.safeParse(CASCADE).success).toBe(true);
		expect(CascadePerformance.safeParse(withPerformance(CASCADE)).success).toBe(
			true,
		);
	});
});

describe("Règles métier", () => {
	// Chemin attendu, relatif à la cascade.
	const path = ["generateurs"];

	it.each([
		["Cascade", Cascade, CASCADE],
		["CascadePerformance", CascadePerformance, withPerformance(CASCADE)],
	] as const)("%s : rejette un générateur en doublon", (_, schema, fixture) => {
		const [first] = fixture.generateurs;
		const result = schema.safeParse({
			...fixture,
			generateurs: [first, first],
		});
		expect(result.success).toBe(false);
		expect(result.error?.issues).toContainEqual(
			expect.objectContaining({ code: "custom", path }),
		);
	});
});
