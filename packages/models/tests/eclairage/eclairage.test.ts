import { describe, expect, it } from "vitest";

import { EclairagePerformance } from "../../src/eclairage/types.js";

import { ECLAIRAGE_PERFORMANCE } from "./eclairage.fixtures.js";

describe("Fixtures valides", () => {
	it("ECLAIRAGE_PERFORMANCE valide EclairagePerformance", () => {
		expect(EclairagePerformance.safeParse(ECLAIRAGE_PERFORMANCE).success).toBe(
			true,
		);
	});
});
