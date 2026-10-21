import { describe, expect, it } from "vitest";

import { Systeme, SystemePerformance } from "../../src/ecs/systeme/types.js";

import {
	SYSTEME,
	SYSTEME_STOCKAGE,
	withPerformance,
} from "./systeme.fixtures.js";

describe("Fixtures valides", () => {
	it("SYSTEME valide Systeme", () => {
		expect(Systeme.safeParse(SYSTEME).success).toBe(true);
		expect(SystemePerformance.safeParse(withPerformance(SYSTEME)).success).toBe(
			true,
		);
	});
	it("SYSTEME_STOCKAGE valide Systeme", () => {
		expect(Systeme.safeParse(SYSTEME_STOCKAGE).success).toBe(true);
		expect(
			SystemePerformance.safeParse(withPerformance(SYSTEME_STOCKAGE)).success,
		).toBe(true);
	});
});
