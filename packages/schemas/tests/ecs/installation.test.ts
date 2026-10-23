import { describe, expect, it } from "vitest";

import {
	Installation,
	InstallationPerformance,
	SolaireThermique,
} from "../../src/ecs/installation/types.js";

import {
	INSTALLATION,
	INSTALLATION_SOLAIRE,
	SOLAIRE_THERMIQUE,
	withPerformance,
} from "./installation.fixtures.js";

describe("Fixtures valides", () => {
	it("SOLAIRE_THERMIQUE valide SolaireThermique", () => {
		expect(SolaireThermique.safeParse(SOLAIRE_THERMIQUE).success).toBe(true);
	});
	it("INSTALLATION valide Installation", () => {
		expect(Installation.safeParse(INSTALLATION).success).toBe(true);
		expect(
			InstallationPerformance.safeParse(withPerformance(INSTALLATION)).success,
		).toBe(true);
	});
	it("INSTALLATION_SOLAIRE valide Installation", () => {
		expect(Installation.safeParse(INSTALLATION_SOLAIRE).success).toBe(true);
		expect(
			InstallationPerformance.safeParse(withPerformance(INSTALLATION_SOLAIRE))
				.success,
		).toBe(true);
	});
});
