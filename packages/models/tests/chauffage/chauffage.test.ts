import { describe, expect, it } from "vitest";

import { Chauffage, ChauffagePerformance } from "../../src/chauffage/types.js";

import {
	getSystemes,
	findSysteme,
	findEmetteur,
	findGenerateur,
	findInstallationBySysteme,
} from "../../src/chauffage/helpers.js";

import type { Generateur } from "../../src/chauffage/generateur/types.js";
import type { Installation } from "../../src/chauffage/installation/types.js";
import { EntityNotFoundError } from "../../src/errors.js";

import { CHAUFFAGE, CHAUFFAGE_PERFORMANCE } from "./chauffage.fixtures.js";
import { CASCADE } from "./cascade.fixtures.js";
import { EMETTEUR } from "./emetteur.fixtures.js";
import {
	CHAUDIERE_COMBUSTION,
	CHAUDIERE_ELECTRIQUE,
	EMETTEUR_ELECTRIQUE,
	PAC_AIR_AIR,
	PAC_CLASSIQUE,
	PAC_HYBRIDE,
	withPerformance as withGenerateurPerformance,
} from "./generateur.fixtures.js";
import {
	INSTALLATION,
	withPerformance as withInstallationPerformance,
} from "./installation.fixtures.js";
import {
	SYSTEME_CENTRAL_HYDRAULIQUE,
	SYSTEME_DIVISE,
} from "./systeme.fixtures.js";

/** UUID valide ne correspondant à aucune entité des fixtures. */
const INCONNU = "c4a0f000-0000-4000-8000-000000000999";

/** Chaudières gaz supplémentaires, dérivées de CHAUDIERE_COMBUSTION. */
const CHAUDIERE_INDIVIDUELLE_2: Generateur = {
	...CHAUDIERE_COMBUSTION,
	id: "c4a0f000-0000-4000-8000-000000000221",
};
const CHAUDIERE_COLLECTIVE_1: Generateur = {
	...CHAUDIERE_COMBUSTION,
	id: "c4a0f000-0000-4000-8000-000000000222",
	position: { ...CHAUDIERE_COMBUSTION.position, generateur_collectif: true },
};
const CHAUDIERE_COLLECTIVE_2: Generateur = {
	...CHAUDIERE_COLLECTIVE_1,
	id: "c4a0f000-0000-4000-8000-000000000223",
};

/**
 * La règle d'agrégat est partagée par Chauffage et ChauffagePerformance :
 * chaque cas est rejoué sur les deux schémas. `gen` / `inst` adaptent les
 * entités ajoutées à la variante (saisie ou calculée).
 */
const VARIANTES = [
	{
		nom: "Chauffage",
		schema: Chauffage,
		base: CHAUFFAGE,
		gen: (g: Generateur) => g,
		inst: (i: Installation) => i,
	},
	{
		nom: "ChauffagePerformance",
		schema: ChauffagePerformance,
		base: CHAUFFAGE_PERFORMANCE,
		gen: withGenerateurPerformance,
		inst: withInstallationPerformance,
	},
] as const;

type Variante = (typeof VARIANTES)[number];

/** Vérifie le rejet et la présence d'une issue custom au chemin attendu. */
function expectIssue(
	variante: Variante,
	value: unknown,
	path: (string | number)[],
) {
	const result = variante.schema.safeParse(value);
	expect(result.success).toBe(false);
	expect(result.error?.issues).toContainEqual(
		expect.objectContaining({ code: "custom", path }),
	);
}

/** Remplace les générateurs de la cascade unique par `ids`. */
const withCascade = (
	variante: Variante,
	ids: string[],
	extra: Generateur[],
) => ({
	...variante.base,
	generateurs: [...variante.base.generateurs, ...extra.map(variante.gen)],
	cascades: [{ ...CASCADE, generateurs: ids }],
});

/** Remplace les systèmes de l'installation unique. */
const withSystemes = (
	variante: Variante,
	systemes: Installation["systemes"],
	extra: Generateur[] = [],
) => ({
	...variante.base,
	generateurs: [...variante.base.generateurs, ...extra.map(variante.gen)],
	installations: [variante.inst({ ...INSTALLATION, systemes })],
});

const CASCADE_PATH = ["cascades", 0, "generateurs"];
const SYSTEME_PATH = ["installations", 0, "systemes"];

describe("Fixtures valides", () => {
	it("CHAUFFAGE valide Chauffage", () => {
		expect(Chauffage.safeParse(CHAUFFAGE).success).toBe(true);
	});
	it("CHAUFFAGE_PERFORMANCE valide ChauffagePerformance", () => {
		expect(ChauffagePerformance.safeParse(CHAUFFAGE_PERFORMANCE).success).toBe(
			true,
		);
	});
});

describe.each(VARIANTES)("Règles métier — $nom", (variante) => {
	describe("Cascades", () => {
		it("rejette un générateur inexistant", () => {
			expectIssue(
				variante,
				withCascade(variante, [CHAUDIERE_COMBUSTION.id, INCONNU], []),
				[...CASCADE_PATH, 1],
			);
		});

		it("rejette le mélange de générateurs collectifs et individuels", () => {
			expectIssue(
				variante,
				withCascade(
					variante,
					[CHAUDIERE_COMBUSTION.id, CHAUDIERE_COLLECTIVE_1.id],
					[CHAUDIERE_COLLECTIVE_1],
				),
				[...CASCADE_PATH, 1],
			);
		});

		it("accepte des générateurs tous collectifs (cas limite : égalité)", () => {
			const value = withCascade(
				variante,
				[CHAUDIERE_COLLECTIVE_1.id, CHAUDIERE_COLLECTIVE_2.id],
				[CHAUDIERE_COLLECTIVE_1, CHAUDIERE_COLLECTIVE_2],
			);
			expect(variante.schema.safeParse(value).success).toBe(true);
		});

		it.each([
			["PAC classique", PAC_CLASSIQUE],
			["chaudière électrique", CHAUDIERE_ELECTRIQUE],
		])("rejette un générateur ni à combustion ni PAC hybride (%s)", (_, g) => {
			expectIssue(
				variante,
				withCascade(variante, [CHAUDIERE_COMBUSTION.id, g.id], [g]),
				[...CASCADE_PATH, 1],
			);
		});

		it("accepte des chaudières à combustion uniquement", () => {
			const value = withCascade(
				variante,
				[CHAUDIERE_COMBUSTION.id, CHAUDIERE_INDIVIDUELLE_2.id],
				[CHAUDIERE_INDIVIDUELLE_2],
			);
			expect(variante.schema.safeParse(value).success).toBe(true);
		});

		it("rejette un générateur en doublon dans une cascade", () => {
			expectIssue(
				variante,
				withCascade(
					variante,
					[CHAUDIERE_COMBUSTION.id, CHAUDIERE_COMBUSTION.id],
					[],
				),
				[...CASCADE_PATH, 1],
			);
		});

		// BUG src/chauffage/types.ts : `seen` est réinitialisé à chaque cascade,
		// la règle « Un générateur ne peut pas être dans plusieurs cascades »
		// ne détecte donc que les doublons internes à une même cascade.
		it("rejette un générateur présent dans plusieurs cascades", () => {
			const value = {
				...variante.base,
				generateurs: [
					...variante.base.generateurs,
					variante.gen(CHAUDIERE_INDIVIDUELLE_2),
				],
				cascades: [
					CASCADE,
					{
						...CASCADE,
						id: "c4a0f000-0000-4000-8000-000000000502",
						generateurs: [CHAUDIERE_INDIVIDUELLE_2.id, CHAUDIERE_COMBUSTION.id],
					},
				],
			};
			expectIssue(variante, value, ["cascades", 1, "generateurs", 1]);
		});
	});

	describe("Systèmes", () => {
		it("rejette un générateur inexistant", () => {
			expectIssue(
				variante,
				withSystemes(variante, [
					{ ...SYSTEME_CENTRAL_HYDRAULIQUE, generateur_id: INCONNU },
					SYSTEME_DIVISE,
				]),
				[...SYSTEME_PATH, 0],
			);
		});

		it("rejette un système central sur un générateur non central", () => {
			expectIssue(
				variante,
				withSystemes(variante, [
					{
						...SYSTEME_CENTRAL_HYDRAULIQUE,
						generateur_id: EMETTEUR_ELECTRIQUE.id,
					},
					SYSTEME_DIVISE,
				]),
				[...SYSTEME_PATH, 0],
			);
		});

		it("rejette un système divisé sur un générateur non divisé", () => {
			expectIssue(
				variante,
				withSystemes(variante, [
					SYSTEME_CENTRAL_HYDRAULIQUE,
					{ ...SYSTEME_DIVISE, generateur_id: CHAUDIERE_COMBUSTION.id },
				]),
				[...SYSTEME_PATH, 1],
			);
		});

		it("accepte un générateur à la fois central et divisé (PAC air/air) dans les deux types de système", () => {
			const value = withSystemes(
				variante,
				[
					{ ...SYSTEME_CENTRAL_HYDRAULIQUE, generateur_id: PAC_AIR_AIR.id },
					{ ...SYSTEME_DIVISE, generateur_id: PAC_AIR_AIR.id },
				],
				[PAC_AIR_AIR],
			);
			expect(variante.schema.safeParse(value).success).toBe(true);
		});

		it("rejette une émission vers un émetteur inexistant", () => {
			expectIssue(
				variante,
				withSystemes(variante, [
					{
						...SYSTEME_CENTRAL_HYDRAULIQUE,
						reseau: {
							...SYSTEME_CENTRAL_HYDRAULIQUE.reseau,
							type_distribution: "hydraulique",
							emissions: [
								{ emetteur_id: EMETTEUR.id },
								{ emetteur_id: INCONNU },
							],
						},
					},
					SYSTEME_DIVISE,
				]),
				[...SYSTEME_PATH, 0, "reseau", "emissions", 1, "emetteur_id"],
			);
		});
	});
});

describe("Helpers", () => {
	/** Seconde installation pour vérifier l'aplatissement multi-installations. */
	const INSTALLATION_2: Installation = {
		...INSTALLATION,
		id: "c4a0f000-0000-4000-8000-000000000402",
		systemes: [
			{
				...SYSTEME_DIVISE,
				id: "c4a0f000-0000-4000-8000-000000000304",
			},
		],
	};
	const MULTI: Chauffage = {
		...CHAUFFAGE,
		installations: [INSTALLATION, INSTALLATION_2],
	};

	it("getSystemes aplatit les systèmes de toutes les installations", () => {
		expect(getSystemes(CHAUFFAGE)).toEqual([
			SYSTEME_CENTRAL_HYDRAULIQUE,
			SYSTEME_DIVISE,
		]);
		expect(getSystemes(MULTI)).toEqual([
			SYSTEME_CENTRAL_HYDRAULIQUE,
			SYSTEME_DIVISE,
			...INSTALLATION_2.systemes,
		]);
	});

	it("findSysteme", () => {
		expect(findSysteme(SYSTEME_DIVISE.id, CHAUFFAGE)).toBe(SYSTEME_DIVISE);
		expect(findSysteme(INSTALLATION_2.systemes[0]!.id, MULTI)).toBe(
			INSTALLATION_2.systemes[0],
		);
		expect(() => findSysteme(INCONNU, CHAUFFAGE)).toThrow(EntityNotFoundError);
	});

	it("findEmetteur", () => {
		expect(findEmetteur(EMETTEUR.id, CHAUFFAGE)).toBe(EMETTEUR);
		expect(() => findEmetteur(INCONNU, CHAUFFAGE)).toThrow(EntityNotFoundError);
	});

	it("findGenerateur", () => {
		expect(findGenerateur(PAC_HYBRIDE.id, CHAUFFAGE)).toBe(PAC_HYBRIDE);
		expect(() => findGenerateur(INCONNU, CHAUFFAGE)).toThrow(
			EntityNotFoundError,
		);
	});

	it("findInstallationBySysteme", () => {
		expect(
			findInstallationBySysteme(SYSTEME_CENTRAL_HYDRAULIQUE.id, CHAUFFAGE),
		).toBe(INSTALLATION);
		expect(
			findInstallationBySysteme(INSTALLATION_2.systemes[0]!.id, MULTI),
		).toBe(INSTALLATION_2);
		expect(() => findInstallationBySysteme(INCONNU, CHAUFFAGE)).toThrow(
			EntityNotFoundError,
		);
	});
});
