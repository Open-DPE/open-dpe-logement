import { describe, expect, it } from "vitest";

import {
	PanneauPhotovoltaique,
	PanneauPhotovoltaiquePerformance,
} from "../../src/production/panneau-photovoltaique/types.js";

import {
	PANNEAU_PHOTOVOLTAIQUE,
	withPerformance,
} from "./panneau-photovoltaique.fixtures.js";

describe("Fixtures valides", () => {
	it("PANNEAU_PHOTOVOLTAIQUE valide PanneauPhotovoltaique", () => {
		expect(
			PanneauPhotovoltaique.safeParse(PANNEAU_PHOTOVOLTAIQUE).success,
		).toBe(true);
		expect(
			PanneauPhotovoltaiquePerformance.safeParse(
				withPerformance(PANNEAU_PHOTOVOLTAIQUE),
			).success,
		).toBe(true);
	});
});
