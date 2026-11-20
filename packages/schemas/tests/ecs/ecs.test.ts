import { describe, expect, it } from "vitest";
import { parseDiagnostic } from "../../src/diagnostic/diagnostic.js";
import { DIAGNOSTIC, patchAt } from "../diagnostic/diagnostic.fixtures.js";
import { GENERATEURS } from "../generateur/generateurs.fixtures.js";
import {
	expectIssue,
	expectStructureIssue,
	expectValid,
	type Path,
} from "../helpers.js";

const INSTALLATION: Path = ["ecs", "installations", 0];
const SYSTEME: Path = [...INSTALLATION, "systemes", 0];

/** Diagnostic dont le système ECS référence le générateur donné. */
const withGenerateur = (generateur: Record<string, unknown>) =>
	parseDiagnostic(
		patchAt(
			{ ...DIAGNOSTIC, generateurs: [...DIAGNOSTIC.generateurs, generateur] },
			SYSTEME,
			{ reference_generateur: generateur["reference"] },
		),
	);

describe("ECS", () => {
	it.each([
		["une chaudière mixte", GENERATEURS.chaudiere_gaz],
		["un chauffe-eau gaz", GENERATEURS.chauffe_eau_gaz],
		["un chauffe-eau thermodynamique", GENERATEURS.chauffe_eau_thermodynamique],
		["une PAC", GENERATEURS.pac_classique],
		["une PAC hybride gaz", GENERATEURS.pac_hybride_gaz],
		["une PAC hybride fioul", GENERATEURS.pac_hybride_fioul],
		["une PAC hybride bois", GENERATEURS.pac_hybride_bois],
		["un réseau urbain", GENERATEURS.reseau_urbain],
	])("accepte un système sur %s", (_, generateur) => {
		const result = withGenerateur(generateur);
		expectValid(result);
		if (result.success)
			expect(
				result.data.ecs.installations[0]!.systemes[0]!.generateur.reference,
			).toBe(generateur.reference);
	});

	it("rejette un générateur sans usage ECS", () => {
		expectIssue(
			withGenerateur(GENERATEURS.convecteur),
			[...SYSTEME, "reference_generateur"],
			"UNPROCESSABLE",
		);
	});

	it("accepte deux systèmes par installation", () => {
		const value = structuredClone(DIAGNOSTIC);
		const systemes = value.ecs.installations[0]!.systemes;
		systemes.push({ ...systemes[0]!, reference: "appoint" });
		expectValid(parseDiagnostic(value));
	});

	it("rejette plus de deux systèmes par installation", () => {
		const value = structuredClone(DIAGNOSTIC);
		const systemes = value.ecs.installations[0]!.systemes;
		systemes.push(
			{ ...systemes[0]!, reference: "appoint-1" },
			{ ...systemes[0]!, reference: "appoint-2" },
		);
		expectStructureIssue(parseDiagnostic(value), [...INSTALLATION, "systemes"]);
	});

	it("rejette une fraction solaire supérieure à 1", () => {
		expectStructureIssue(
			parseDiagnostic(
				patchAt(DIAGNOSTIC, INSTALLATION, {
					solaire_thermique: {
						usage: "ecs",
						annee_installation: null,
						fecs: 1.5,
					},
				}),
			),
			[...INSTALLATION, "solaire_thermique", "fecs"],
		);
	});
});
