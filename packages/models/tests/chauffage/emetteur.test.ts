import { describe, expect, it } from "vitest";

import {
	Emetteur,
	EmetteurPerformance,
} from "../../src/chauffage/emetteur/types.js";
import { EMETTEUR, withPerformance } from "./emetteur.fixtures.js";

describe("Fixtures valides", () => {
	it("EMETTEUR valide Emetteur et EmetteurPerformance", () => {
		expect(Emetteur.safeParse(EMETTEUR).success).toBe(true);
		expect(
			EmetteurPerformance.safeParse(withPerformance(EMETTEUR)).success,
		).toBe(true);
	});
});
