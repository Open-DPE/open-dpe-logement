import { describe, expect, it } from "vitest";

import {
	Ventilation,
	VentilationPerformance,
} from "../../src/ventilation/types.js";

import { findInstallation } from "../../src/ventilation/helpers.js";

import { EntityNotFoundError } from "../../src/errors.js";

import {
	VENTILATION,
	VENTILATION_PERFORMANCE,
} from "./ventilation.fixtures.js";
import { INSTALLATION_VMC_DOUBLE_FLUX } from "./installation.fixtures.js";

describe("Fixtures valides", () => {
	it("VENTILATION valide Ventilation", () => {
		expect(Ventilation.safeParse(VENTILATION).success).toBe(true);
	});
	it("VENTILATION_PERFORMANCE valide VentilationPerformance", () => {
		expect(
			VentilationPerformance.safeParse(VENTILATION_PERFORMANCE).success,
		).toBe(true);
	});
});

describe("Helpers", () => {
	it("findInstallation retourne l'installation référencée", () => {
		expect(findInstallation(INSTALLATION_VMC_DOUBLE_FLUX.id, VENTILATION)).toBe(
			INSTALLATION_VMC_DOUBLE_FLUX,
		);
	});
	it("findInstallation lève EntityNotFoundError si l'id est inconnu", () => {
		expect(() =>
			findInstallation("4f0b1c2a-0000-4000-8000-ffffffffffff", VENTILATION),
		).toThrow(EntityNotFoundError);
	});
});
