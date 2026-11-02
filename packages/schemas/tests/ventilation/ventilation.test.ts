import { describe, expect, it } from "vitest";
import {
	isVentilationMecanique,
	isVentilationMecaniqueAutres,
	isVentilationNaturelle,
	isVentilationPuitsClimatique,
	isVentilationVMCDoubleFlux,
} from "../../src/ventilation/ventilation.installation.js";
import {
	expectNoIssueAt,
	expectStructureIssue,
	expectValid,
	parseWith,
} from "../helpers.js";

const INSTALLATION = ["ventilation", "installations", 0];

const MECANIQUE = {
	annee_installation: 2005,
	installation_collective: false,
	echangeur_thermique: true,
};

describe("Ventilation", () => {
	it.each([
		[
			"naturelle",
			{ type: "ventilation_ouverture_fenetres" },
			[isVentilationNaturelle],
		],
		[
			"VMC simple flux",
			{ type: "vmc_simple_flux_hygroreglable_b" },
			[isVentilationMecanique, isVentilationMecaniqueAutres],
		],
		[
			"VMC double flux",
			{ ...MECANIQUE, type: "vmc_double_flux" },
			[isVentilationMecanique, isVentilationVMCDoubleFlux],
		],
		[
			"puits climatique",
			{ ...MECANIQUE, type: "puits_climatique" },
			[isVentilationMecanique, isVentilationPuitsClimatique],
		],
	])("accepte une ventilation %s", (_, patch, gardes) => {
		const result = parseWith(INSTALLATION, patch);
		expectValid(result);
		if (!result.success) return;
		const installation = result.data.ventilation.installations[0]!;
		for (const garde of gardes) expect(garde(installation)).toBe(true);
	});

	it("n'applique pas les règles d'année à une ventilation naturelle", () => {
		// L'année d'installation n'existe pas pour une ventilation naturelle.
		const result = parseWith(INSTALLATION, {
			type: "ventilation_naturelle_conduit",
			annee_installation: 1900,
		});
		expectValid(result);
		expectNoIssueAt(result, [...INSTALLATION, "annee_installation"]);
	});

	it("rejette une VMC double flux sans échangeur renseigné", () => {
		expectStructureIssue(parseWith(INSTALLATION, { type: "vmc_double_flux" }), [
			...INSTALLATION,
			"echangeur_thermique",
		]);
	});

	it("rejette un diagnostic sans ventilation", () => {
		expectStructureIssue(parseWith(["ventilation"], { installations: [] }), [
			"ventilation",
			"installations",
		]);
	});
});
