import { describe, expect, it } from "vitest";
import { parseDiagnostic } from "../../src/diagnostic/diagnostic.js";
import {
	isReseauAeraulique,
	isReseauHydraulique,
	isSystemeCentral,
	isSystemeDivise,
} from "../../src/chauffage/chauffage.systeme.js";
import { DIAGNOSTIC, patchAt } from "../diagnostic/diagnostic.fixtures.js";
import { GENERATEURS } from "../diagnostic/generateurs.fixtures.js";
import {
	expectIssue,
	expectStructureIssue,
	expectValid,
	type Path,
} from "../helpers.js";

const SYSTEME: Path = ["chauffage", "installations", 0, "systemes", 0];

const RESEAU_AERAULIQUE = {
	type_distribution: "aeraulique",
	fluide_frigorigene: true,
	niveaux_desservis: 1,
	isolation: null,
	emissions: [],
};

/** Diagnostic de référence complété des générateurs donnés. */
const withGenerateurs = (
	...generateurs: Record<string, unknown>[]
): typeof DIAGNOSTIC =>
	({
		...DIAGNOSTIC,
		generateurs: [...DIAGNOSTIC.generateurs, ...generateurs],
	}) as typeof DIAGNOSTIC;

/** Diagnostic dont le premier système est remplacé par `patch`. */
const withSysteme = (
	patch: Record<string, unknown>,
	...generateurs: Record<string, unknown>[]
) => parseDiagnostic(patchAt(withGenerateurs(...generateurs), SYSTEME, patch));

/** Diagnostic contenant une cascade des générateurs référencés. */
const withCascade = (
	references: string[],
	...generateurs: Record<string, unknown>[]
) =>
	parseDiagnostic(
		patchAt(withGenerateurs(...generateurs), ["chauffage"], {
			cascades: [{ description: "", priorite: null, generateurs: references }],
		}),
	);

describe("Systèmes", () => {
	it("accepte un système central hydraulique", () => {
		const result = parseDiagnostic(DIAGNOSTIC);
		expectValid(result);
		if (!result.success) return;
		const systeme = result.data.chauffage.installations[0]!.systemes[0]!;
		expect(isSystemeCentral(systeme)).toBe(true);
		expect(isSystemeDivise(systeme)).toBe(false);
		if (systeme.reseau) expect(isReseauHydraulique(systeme.reseau)).toBe(true);
	});

	it("accepte un système central aéraulique", () => {
		const result = withSysteme(
			{ reference_generateur: "pac-air-air", reseau: RESEAU_AERAULIQUE },
			GENERATEURS.pac_air_air,
		);
		expectValid(result);
		if (!result.success) return;
		const { reseau } = result.data.chauffage.installations[0]!.systemes[0]!;
		expect(reseau && isReseauAeraulique(reseau)).toBe(true);
	});

	it.each([
		["un convecteur", GENERATEURS.convecteur],
		["une PAC air/air", GENERATEURS.pac_air_air],
	])("accepte un système divisé sur %s", (_, generateur) => {
		const result = withSysteme(
			{ reference_generateur: generateur.reference, reseau: null },
			generateur,
		);
		expectValid(result);
		if (result.success)
			expect(
				isSystemeDivise(result.data.chauffage.installations[0]!.systemes[0]!),
			).toBe(true);
	});

	it("rejette un système central sur un générateur divisé", () => {
		expectIssue(
			withSysteme(
				{ reference_generateur: "convecteur" },
				GENERATEURS.convecteur,
			),
			[...SYSTEME, "reference_generateur"],
			"UNPROCESSABLE",
		);
	});

	it("rejette un système divisé sur un générateur central", () => {
		expectIssue(
			withSysteme({ reseau: null }),
			[...SYSTEME, "reference_generateur"],
			"UNPROCESSABLE",
		);
	});

	it("rejette un système sur un générateur sans usage chauffage", () => {
		expectIssue(
			withSysteme({ reference_generateur: "chauffe-eau" }),
			[...SYSTEME, "reference_generateur"],
			"UNPROCESSABLE",
		);
	});

	it("rejette un réseau hydraulique sans émission", () => {
		expectStructureIssue(
			parseDiagnostic(
				patchAt(DIAGNOSTIC, [...SYSTEME, "reseau"], { emissions: [] }),
			),
			[...SYSTEME, "reseau"],
		);
	});
});

describe("Cascades", () => {
	it("accepte une cascade de chaudières individuelles", () => {
		const result = withCascade(
			["chaudiere", "chaudiere-fioul"],
			GENERATEURS.chaudiere_fioul,
		);
		expectValid(result);
		if (result.success) {
			const { cascades } = result.data.chauffage;
			expect(cascades[0]!.generateurs[0]).toBe(result.data.generateurs[0]);
		}
	});

	it("accepte une cascade d'une chaudière et d'une PAC hybride", () => {
		expectValid(
			withCascade(
				["chaudiere", "pac-hybride-gaz"],
				GENERATEURS.pac_hybride_gaz,
			),
		);
	});

	it("rejette un générateur inexistant", () => {
		expectIssue(
			withCascade(["chaudiere", "inconnu"]),
			["chauffage", "cascades", 0, "generateurs", 1],
			"NOT_FOUND",
		);
	});

	it("rejette un générateur qui n'est pas une chaudière à combustion ou une PAC hybride", () => {
		expectIssue(
			withCascade(["chaudiere", "convecteur"], GENERATEURS.convecteur),
			["chauffage", "cascades", 0, "generateurs", 1],
			"UNPROCESSABLE",
		);
	});

	it("rejette le mélange de générateurs collectifs et individuels", () => {
		expectIssue(
			withCascade(
				["chaudiere", "chaudiere-gaz-collective"],
				GENERATEURS.chaudiere_gaz_collective,
			),
			["chauffage", "cascades", 0, "generateurs"],
			"UNPROCESSABLE",
		);
	});

	it("rejette une cascade d'un seul générateur", () => {
		expectStructureIssue(withCascade(["chaudiere"]), [
			"chauffage",
			"cascades",
			0,
			"generateurs",
		]);
	});

	it("rejette un générateur en doublon", () => {
		expectStructureIssue(withCascade(["chaudiere", "chaudiere"]), [
			"chauffage",
			"cascades",
			0,
			"generateurs",
		]);
	});
});

describe("Émetteurs et installations", () => {
	it("rejette une référence d'émetteur dupliquée", () => {
		const value = structuredClone(DIAGNOSTIC);
		value.chauffage.emetteurs.push({ ...value.chauffage.emetteurs[0]! });
		expectIssue(
			parseDiagnostic(value),
			["chauffage", "emetteurs", 1, "reference"],
			"UNPROCESSABLE",
		);
	});

	it("accepte une installation avec solaire thermique", () => {
		expectValid(
			parseDiagnostic(
				patchAt(DIAGNOSTIC, ["chauffage", "installations", 0], {
					solaire_thermique: {
						usage: "chauffage_ecs",
						annee_installation: null,
						fch: 0.3,
					},
				}),
			),
		);
	});

	it("rejette un diagnostic sans installation de chauffage", () => {
		expectStructureIssue(
			parseDiagnostic(
				patchAt(DIAGNOSTIC, ["chauffage"], { installations: [] }),
			),
			["chauffage", "installations"],
		);
	});
});
