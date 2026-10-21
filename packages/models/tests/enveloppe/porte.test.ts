import { describe, expect, it } from "vitest";

import { Porte, PortePerformance } from "../../src/enveloppe/porte/types.js";
import { PORTE, PORTE_LNC, withPerformance } from "./porte.fixtures.js";

describe("Fixtures valides", () => {
	it("PORTE valide Porte", () => {
		expect(Porte.safeParse(PORTE).success).toBe(true);
		expect(PortePerformance.safeParse(withPerformance(PORTE)).success).toBe(
			true,
		);
	});
	it("PORTE_LNC valide Porte", () => {
		expect(Porte.safeParse(PORTE_LNC).success).toBe(true);
		expect(PortePerformance.safeParse(withPerformance(PORTE_LNC)).success).toBe(
			true,
		);
	});
});
