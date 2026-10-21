import { describe, expect, it } from "vitest";

import {
	Installation,
	InstallationPerformance,
} from "../../src/refroidissement/installation/types.js";

import { INSTALLATION, withPerformance } from "./installation.fixtures.js";

describe("Fixtures valides", () => {
	it("INSTALLATION valide Installation", () => {
		expect(Installation.safeParse(INSTALLATION).success).toBe(true);
		expect(
			InstallationPerformance.safeParse(withPerformance(INSTALLATION)).success,
		).toBe(true);
	});
});
