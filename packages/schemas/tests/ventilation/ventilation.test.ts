import { describe, expect, it } from "vitest";
import { ValidationError, ventilation } from "../../src/index.js";
import { DIAGNOSTIC } from "../diagnostic/diagnostic.fixtures.js";
import {
	MESSAGES,
	expectNoIssueAt,
	expectStructureIssue,
	expectValid,
	parseWith,
} from "../helpers.js";

const { installation } = ventilation;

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
			[installation.isVentilationNaturelle],
		],
		[
			"VMC simple flux",
			{ type: "vmc_simple_flux_hygroreglable_b" },
			[
				installation.isVentilationMecanique,
				installation.isAutreInstallationMecanique,
			],
		],
		[
			"VMC double flux",
			{ ...MECANIQUE, type: "vmc_double_flux" },
			[installation.isVentilationMecanique, installation.isVMCDoubleFlux],
		],
		[
			"puits climatique",
			{ ...MECANIQUE, type: "puits_climatique" },
			[installation.isVentilationMecanique, installation.isPuitsClimatique],
		],
	])("accepte une ventilation %s", (_, patch, gardes) => {
		const result = parseWith(INSTALLATION, patch);
		expectValid(result);
		if (!result.success) return;
		const installation = result.data.ventilation.installations[0]!;
		// Les gardes des variantes mécaniques ne portent que sur une ventilation mécanique
		for (const garde of gardes) expect(garde(installation as never)).toBe(true);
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

/** Issues levées par `parse`, au format `chemin : message` (vide si valide). */
function issuesOf(parse: () => unknown): string[] {
	try {
		parse();
		return [];
	} catch (error) {
		if (!(error instanceof ValidationError)) throw error;
		return error.issues.map(
			({ path, message }) => `${path.join(".")} : ${message}`,
		);
	}
}

describe("Validation de la ventilation seule", () => {
	const VENTILATION = DIAGNOSTIC.ventilation;
	const [VMC] = VENTILATION.installations;

	it("valide et normalise une ventilation", () => {
		const result = ventilation.parseVentilationDto({
			installations: [{ ...VMC, reference: "  VMC  Principale " }],
		});
		expect(result.installations[0]!.reference).toBe("vmc principale");
	});

	it("valide une installation", () => {
		expect(ventilation.installation.parseInstallationDto(VMC)).toEqual(VMC);
	});

	it("rejette une donnée non conforme, chemins relatifs à l'entité", () => {
		expect(() => ventilation.parseVentilationDto(null)).toThrow(
			ValidationError,
		);
		expect(
			issuesOf(() =>
				ventilation.installation.parseInstallationDto({ ...VMC, surface: -1 }),
			),
		).toHaveLength(1);
		expect(
			issuesOf(() => ventilation.parseVentilationDto({ installations: [] })),
		).toHaveLength(1);
	});

	it("rejette des installations de même référence", () => {
		expect(
			issuesOf(() =>
				ventilation.parseVentilationDto({ installations: [VMC, VMC, VMC] }),
			),
		).toEqual([
			`installations.1.reference : ${MESSAGES.reference_dupliquee}`,
			`installations.2.reference : ${MESSAGES.reference_dupliquee}`,
		]);
	});

	it("compare les références normalisées", () => {
		expect(
			issuesOf(() =>
				ventilation.parseVentilationDto({
					installations: [
						VMC,
						{ ...VMC, reference: ` ${VMC!.reference.toUpperCase()} ` },
					],
				}),
			),
		).toEqual([`installations.1.reference : ${MESSAGES.reference_dupliquee}`]);
	});

	// Les années dépendent du bâtiment et de la date de visite : hors périmètre.
	it("n'applique pas les règles qui dépendent du reste du diagnostic", () => {
		expect(
			issuesOf(() =>
				ventilation.installation.parseInstallationDto({
					...VMC,
					annee_installation: 1800,
				}),
			),
		).toEqual([]);
	});
});
