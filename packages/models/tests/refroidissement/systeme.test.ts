import { describe, expect, it } from "vitest";

import {
	Systeme,
	SystemePerformance,
} from "../../src/refroidissement/systeme/types.js";

import { SYSTEME, withPerformance } from "./systeme.fixtures.js";

describe("Fixtures valides", () => {
	it("SYSTEME valide Systeme", () => {
		expect(Systeme.safeParse(SYSTEME).success).toBe(true);
		expect(SystemePerformance.safeParse(withPerformance(SYSTEME)).success).toBe(
			true,
		);
	});
});
