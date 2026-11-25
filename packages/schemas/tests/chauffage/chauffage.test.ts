import { describe, expect, it } from "vitest";
import {
	isSystemeAeraulique,
	isSystemeCentral,
	isSystemeDivise,
	isSystemeHydraulique,
} from "../../src/chauffage/chauffage.systeme.js";
import {
	EmetteurDto,
	isAutreEmetteur,
	isPlafondChauffant,
	isPlancherChauffant,
	isRadiateur,
} from "../../src/chauffage/chauffage.emetteur.js";
import {
	TypeProgrammation,
	TypeRegulation,
} from "../../src/chauffage/chauffage.installation.js";
import { DIAGNOSTIC, patchAt } from "../diagnostic/diagnostic.fixtures.js";
import { GENERATEURS } from "../generateur/generateurs.fixtures.js";
import {
	expectIssue,
	expectStructureIssue,
	expectValid,
	issuesOf,
	type Path,
	MESSAGES,
	tryParse,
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
) => tryParse(patchAt(withGenerateurs(...generateurs), SYSTEME, patch));

/** Diagnostic contenant une cascade des générateurs référencés. */
const withCascade = (
	references: string[],
	...generateurs: Record<string, unknown>[]
) =>
	tryParse(
		patchAt(withGenerateurs(...generateurs), ["chauffage"], {
			cascades: [
				{
					reference: "cascade",
					description: "",
					priorite: null,
					generateurs: references,
				},
			],
		}),
	);

describe("Systèmes", () => {
	it("accepte un système central hydraulique", () => {
		const result = tryParse(DIAGNOSTIC);
		expectValid(result);
		if (!result.success) return;
		const systeme = result.data.chauffage.installations[0]!.systemes[0]!;
		expect(isSystemeCentral(systeme)).toBe(true);
		expect(isSystemeDivise(systeme)).toBe(false);
		expect(isSystemeHydraulique(systeme)).toBe(true);
	});

	it("accepte un système central aéraulique", () => {
		const result = withSysteme(
			{ reference_generateur: "pac-air-air", reseau: RESEAU_AERAULIQUE },
			GENERATEURS.pac_air_air,
		);
		expectValid(result);
		if (!result.success) return;
		const systeme = result.data.chauffage.installations[0]!.systemes[0]!;
		expect(isSystemeAeraulique(systeme)).toBe(true);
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

	it("rejette un système aéraulique sur un générateur non aéraulique", () => {
		expectIssue(
			withSysteme({ reseau: RESEAU_AERAULIQUE }),
			[...SYSTEME, "reference_generateur"],
			MESSAGES.systeme_aeraulique,
		);
	});

	it("rejette un système central sur un générateur divisé", () => {
		expectIssue(
			withSysteme(
				{ reference_generateur: "convecteur" },
				GENERATEURS.convecteur,
			),
			[...SYSTEME, "reference_generateur"],
			MESSAGES.systeme_hydraulique,
		);
	});

	it("rejette un système divisé sur un générateur central", () => {
		expectIssue(
			withSysteme({ reseau: null }),
			[...SYSTEME, "reference_generateur"],
			MESSAGES.systeme_divise,
		);
	});

	it("rejette un système sur un générateur sans usage chauffage", () => {
		expectIssue(
			withSysteme({ reference_generateur: "chauffe-eau" }),
			[...SYSTEME, "reference_generateur"],
			MESSAGES.sans_chauffage,
		);
	});

	it("rejette un réseau hydraulique sans émission", () => {
		expectStructureIssue(
			tryParse(patchAt(DIAGNOSTIC, [...SYSTEME, "reseau"], { emissions: [] })),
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
			MESSAGES.reference_inconnue,
		);
	});

	it("rejette un générateur sans usage chauffage", () => {
		expectIssue(
			withCascade(["chaudiere", "chauffe-eau"]),
			["chauffage", "cascades", 0, "generateurs", 1],
			MESSAGES.sans_chauffage,
		);
	});

	it("rejette un générateur qui n'est pas une chaudière à combustion ou une PAC hybride", () => {
		expectIssue(
			withCascade(["chaudiere", "convecteur"], GENERATEURS.convecteur),
			["chauffage", "cascades", 0, "generateurs", 1],
			"générateur référencé incompatible avec une cascade",
		);
	});

	it("rejette le mélange de générateurs collectifs et individuels", () => {
		expectIssue(
			withCascade(
				["chaudiere", "chaudiere-gaz-collective"],
				GENERATEURS.chaudiere_gaz_collective,
			),
			["chauffage", "cascades", 0, "generateurs"],
			"générateurs référencés individuels et collectifs",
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

	it("rejette un générateur en doublon, par une seule issue", () => {
		expect(issuesOf(withCascade(["chaudiere", "chaudiere"]))).toEqual([
			`chauffage.cascades.0.generateurs.1 : ${MESSAGES.element_duplique}`,
		]);
	});
});

describe("Émetteurs et installations", () => {
	const GARDES = [
		isRadiateur,
		isPlancherChauffant,
		isPlafondChauffant,
		isAutreEmetteur,
	];

	it.each([
		["radiateur", isRadiateur],
		["radiateur_monotube", isRadiateur],
		["radiateur_bitube", isRadiateur],
		["plancher_chauffant", isPlancherChauffant],
		["plafond_chauffant", isPlafondChauffant],
		["autres", isAutreEmetteur],
	])("discrimine un émetteur %s", (type, attendue) => {
		const emetteur = EmetteurDto.parse({
			...DIAGNOSTIC.chauffage.emetteurs[0],
			type,
		});
		for (const garde of GARDES)
			expect(garde(emetteur), garde.name).toBe(garde === attendue);
	});

	it("rejette une référence d'émetteur dupliquée", () => {
		const value = structuredClone(DIAGNOSTIC);
		value.chauffage.emetteurs.push({ ...value.chauffage.emetteurs[0]! });
		expectIssue(
			tryParse(value),
			["chauffage", "emetteurs", 1, "reference"],
			MESSAGES.reference_dupliquee,
		);
	});

	it("accepte une installation avec solaire thermique", () => {
		expectValid(
			tryParse(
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
			tryParse(patchAt(DIAGNOSTIC, ["chauffage"], { installations: [] })),
			["chauffage", "installations"],
		);
	});
});

describe("Intermittence", () => {
	const INSTALLATION: Path = ["chauffage", "installations", 0];

	const REGULATIONS = Object.values(TypeRegulation);
	const PROGRAMMATIONS = Object.values(TypeProgrammation);

	// Toutes les combinaisons sont valides : la correspondance avec le tableau
	// I0 de la méthode 3CL-DPE relève du moteur de calcul, pas du schéma.
	it.each(
		REGULATIONS.flatMap((regulation) =>
			PROGRAMMATIONS.map((programmation) => [regulation, programmation]),
		),
	)(
		"accepte la régulation %s avec la programmation %s",
		(regulation, programmation) => {
			const result = tryParse(
				patchAt(DIAGNOSTIC, INSTALLATION, { regulation, programmation }),
			);
			expectValid(result);
			if (!result.success) return;
			const installation = result.data.chauffage.installations[0]!;
			expect(installation.regulation).toBe(regulation);
			expect(installation.programmation).toBe(programmation);
		},
	);

	it.each(["regulation", "programmation"])(
		"rejette une installation sans %s",
		(propriete) => {
			expectStructureIssue(
				tryParse(patchAt(DIAGNOSTIC, INSTALLATION, { [propriete]: undefined })),
				[...INSTALLATION, propriete],
			);
		},
	);

	// Anciennes valeurs 3CL-DPE : l'intermittence par pièce relève de
	// `regulation`, l'intermittence centrale collective de `programmation`.
	it.each([
		["regulation", true],
		["regulation", "minimum_temperature"],
		["programmation", "central_collectif_avec_detection_presence"],
		["programmation", "terminal_avec_minimum_temperature"],
	])("rejette %s = %s", (propriete, valeur) => {
		expectStructureIssue(
			tryParse(patchAt(DIAGNOSTIC, INSTALLATION, { [propriete]: valeur })),
			[...INSTALLATION, propriete],
		);
	});

	it("ne conserve pas d'intermittence au niveau du système", () => {
		const result = withSysteme({
			regulation: true,
			programmation: "central_avec_minimum_temperature",
		});
		expectValid(result);
		if (!result.success) return;
		const systeme = result.data.chauffage.installations[0]!.systemes[0]!;
		expect(systeme).not.toHaveProperty("regulation");
		expect(systeme).not.toHaveProperty("programmation");
	});
});

describe("Règles complémentaires", () => {
	it("rejette un émetteur référencé deux fois par un réseau", () => {
		const reseau = [...SYSTEME, "reseau"];
		expectIssue(
			tryParse(
				patchAt(DIAGNOSTIC, reseau, {
					emissions: [
						{ reference_emetteur: "radiateurs" },
						{ reference_emetteur: "radiateurs" },
					],
				}),
			),
			[...reseau, "emissions", 1],
			MESSAGES.element_duplique,
		);
	});

	it.each([
		["antérieure au bâtiment", 1989, MESSAGES.annee_min],
		["postérieure au diagnostic", 2025, MESSAGES.annee_max],
	])("rejette une année de solaire thermique %s", (_, annee, message) => {
		const installation = ["chauffage", "installations", 0];
		expectIssue(
			tryParse(
				patchAt(DIAGNOSTIC, installation, {
					solaire_thermique: {
						usage: "chauffage",
						annee_installation: annee,
						fch: null,
					},
				}),
			),
			[...installation, "solaire_thermique", "annee_installation"],
			message,
		);
	});
});
