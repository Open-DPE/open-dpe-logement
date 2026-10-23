import { describe, expect, it } from "vitest";

import {
	Production,
	ProductionPerformance,
} from "../../src/production/types.js";

import {
	PRODUCTION,
	PRODUCTION_VIDE,
	PRODUCTION_PERFORMANCE,
} from "./production.fixtures.js";

describe("Fixtures valides", () => {
	it("PRODUCTION_VIDE valide Production", () => {
		expect(Production.safeParse(PRODUCTION_VIDE).success).toBe(true);
	});
	it("PRODUCTION valide Production", () => {
		expect(Production.safeParse(PRODUCTION).success).toBe(true);
	});
	it("PRODUCTION_PERFORMANCE valide ProductionPerformance", () => {
		expect(
			ProductionPerformance.safeParse(PRODUCTION_PERFORMANCE).success,
		).toBe(true);
	});
});
