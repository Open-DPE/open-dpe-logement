import { describe, expect, it } from "vitest";

import {
	Refroidissement,
	RefroidissementPerformance,
} from "../../src/refroidissement/types.js";

import {
	findGenerateur,
	findInstallation,
} from "../../src/refroidissement/helpers.js";

import { EntityNotFoundError } from "../../src/errors.js";

import {
	REFROIDISSEMENT,
	REFROIDISSEMENT_VIDE,
	REFROIDISSEMENT_PERFORMANCE,
} from "./refroidissement.fixtures.js";
import { PAC } from "./generateur.fixtures.js";
import { INSTALLATION } from "./installation.fixtures.js";

const ID_INCONNU = "4f0b1c2a-0000-4000-8000-ffffffffffff";

/** Chemin de l'issue levée par le superRefine, relatif au refroidissement. */
const PATH_GENERATEUR_ID = ["installations", 0, "systemes", 0, "generateur_id"];

describe("Fixtures valides", () => {
	it("REFROIDISSEMENT_VIDE valide Refroidissement", () => {
		expect(Refroidissement.safeParse(REFROIDISSEMENT_VIDE).success).toBe(true);
	});
	it("REFROIDISSEMENT valide Refroidissement", () => {
		expect(Refroidissement.safeParse(REFROIDISSEMENT).success).toBe(true);
	});
	it("REFROIDISSEMENT_PERFORMANCE valide RefroidissementPerformance", () => {
		expect(
			RefroidissementPerformance.safeParse(REFROIDISSEMENT_PERFORMANCE).success,
		).toBe(true);
	});
});

describe("Règles métier", () => {
	it("Refroidissement : un système doit référencer un générateur existant", () => {
		const value: Refroidissement = {
			...REFROIDISSEMENT,
			installations: [
				{ ...INSTALLATION, systemes: [{ generateur_id: ID_INCONNU }] },
			],
		};
		const result = Refroidissement.safeParse(value);
		expect(result.success).toBe(false);
		expect(result.error?.issues).toContainEqual(
			expect.objectContaining({ code: "custom", path: PATH_GENERATEUR_ID }),
		);
	});
	it("RefroidissementPerformance : un système doit référencer un générateur existant", () => {
		const installation = REFROIDISSEMENT_PERFORMANCE.installations[0]!;
		const value = {
			...REFROIDISSEMENT_PERFORMANCE,
			installations: [
				{
					...installation,
					systemes: [
						{ ...installation.systemes[0]!, generateur_id: ID_INCONNU },
					],
				},
			],
		};
		const result = RefroidissementPerformance.safeParse(value);
		expect(result.success).toBe(false);
		expect(result.error?.issues).toContainEqual(
			expect.objectContaining({ code: "custom", path: PATH_GENERATEUR_ID }),
		);
	});
});

describe("Helpers", () => {
	it("findGenerateur retourne le générateur référencé", () => {
		expect(findGenerateur(PAC.id, REFROIDISSEMENT)).toBe(PAC);
	});
	it("findGenerateur lève EntityNotFoundError si l'id est inconnu", () => {
		expect(() => findGenerateur(ID_INCONNU, REFROIDISSEMENT)).toThrow(
			EntityNotFoundError,
		);
	});
	it("findInstallation retourne l'installation référencée", () => {
		expect(findInstallation(INSTALLATION.id, REFROIDISSEMENT)).toBe(
			INSTALLATION,
		);
	});
	it("findInstallation lève EntityNotFoundError si l'id est inconnu", () => {
		expect(() => findInstallation(ID_INCONNU, REFROIDISSEMENT)).toThrow(
			EntityNotFoundError,
		);
	});
});
