import { describe, expect, it } from "vitest";

import { Niveau, NiveauPerformance } from "../../src/enveloppe/niveau/types.js";
import { NIVEAU, withPerformance } from "./niveau.fixtures.js";

describe("Fixtures valides", () => {
	it("NIVEAU valide Niveau", () => {
		expect(Niveau.safeParse(NIVEAU).success).toBe(true);
		expect(NiveauPerformance.safeParse(withPerformance(NIVEAU)).success).toBe(
			true,
		);
	});
});
