import { describe, expect, it } from "vitest";

import {
	Installation,
	InstallationPerformance,
	SolaireThermique,
} from "../../src/chauffage/installation/types.js";

import {
	INSTALLATION,
	SOLAIRE_THERMIQUE,
	withPerformance,
} from "./installation.fixtures.js";

describe("Fixtures valides", () => {
	it("SOLAIRE_THERMIQUE valide SolaireThermique", () => {
		expect(SolaireThermique.safeParse(SOLAIRE_THERMIQUE).success).toBe(true);
	});
	it("INSTALLATION valide Installation et InstallationPerformance", () => {
		expect(Installation.safeParse(INSTALLATION).success).toBe(true);
		expect(
			InstallationPerformance.safeParse(withPerformance(INSTALLATION)).success,
		).toBe(true);
	});
});
