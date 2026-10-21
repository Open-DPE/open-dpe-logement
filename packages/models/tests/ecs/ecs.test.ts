import { describe, expect, it } from "vitest";

import { Ecs, EcsPerformance } from "../../src/ecs/types.js";

import {
	getSystemes,
	findGenerateur,
	findInstallation,
	findInstallationBySysteme,
} from "../../src/ecs/helpers.js";

import { EntityNotFoundError } from "../../src/errors.js";

import { ECS, ECS_PERFORMANCE, withPerformance } from "./ecs.fixtures.js";
import {
	CHAUDIERE_COMBUSTION,
	CHAUFFE_EAU_ELECTRIQUE,
} from "./generateur.fixtures.js";
import { INSTALLATION, INSTALLATION_SOLAIRE } from "./installation.fixtures.js";
import { SYSTEME, SYSTEME_STOCKAGE } from "./systeme.fixtures.js";

/** UUID valide ne correspondant à aucune entité des fixtures. */
const ID_INCONNU = "ec500000-0000-4000-8000-000000000999";

/** ECS dont le second système référence un générateur inexistant. */
const ECS_GENERATEUR_INCONNU: Ecs = {
	...ECS,
	installations: [
		{
			...INSTALLATION_SOLAIRE,
			systemes: [SYSTEME, { ...SYSTEME_STOCKAGE, generateur_id: ID_INCONNU }],
		},
	],
};

describe("Fixtures valides", () => {
	it("ECS valide Ecs", () => {
		expect(Ecs.safeParse(ECS).success).toBe(true);
	});
	it("ECS_PERFORMANCE valide EcsPerformance", () => {
		expect(EcsPerformance.safeParse(ECS_PERFORMANCE).success).toBe(true);
	});
});

describe("Règles métier", () => {
	it("rejette un système référençant un générateur inexistant", () => {
		const result = Ecs.safeParse(ECS_GENERATEUR_INCONNU);
		expect(result.success).toBe(false);
		// Le chemin est préfixé par "ecs" dans le code source (convention du
		// projet, cf. chauffage) : voir rapport.
		expect(result.error?.issues).toContainEqual(
			expect.objectContaining({
				code: "custom",
				path: ["installations", 0, "systemes", 1, "generateur_id"],
			}),
		);
	});
	it("signale une issue par système en défaut", () => {
		const result = Ecs.safeParse({
			...ECS,
			installations: [
				INSTALLATION,
				{
					...INSTALLATION_SOLAIRE,
					systemes: [
						{ ...SYSTEME, generateur_id: ID_INCONNU },
						{ ...SYSTEME_STOCKAGE, generateur_id: ID_INCONNU },
					],
				},
			],
		});
		expect(result.success).toBe(false);
		const paths = result.error?.issues
			.filter((i) => i.code === "custom")
			.map((i) => i.path);
		expect(paths).toEqual([
			["installations", 1, "systemes", 0, "generateur_id"],
			["installations", 1, "systemes", 1, "generateur_id"],
		]);
	});
	// Incohérence : EcsPerformance est construit par `_Ecs.extend(...)` et ne
	// réapplique pas le superRefine de `Ecs`. La référence systeme →
	// generateur n'est donc pas vérifiée sur la variante calculée.
	it("EcsPerformance rejette un système référençant un générateur inexistant", () => {
		const result = EcsPerformance.safeParse(
			withPerformance(ECS_GENERATEUR_INCONNU),
		);
		expect(result.success).toBe(false);
	});
});

describe("Helpers", () => {
	it("getSystemes aplatit les systèmes de toutes les installations", () => {
		expect(getSystemes(ECS)).toEqual([SYSTEME, SYSTEME_STOCKAGE]);
		expect(
			getSystemes({
				...ECS,
				installations: [INSTALLATION, INSTALLATION_SOLAIRE],
			}),
		).toEqual([SYSTEME, SYSTEME, SYSTEME_STOCKAGE]);
	});
	it("findGenerateur retrouve le générateur par id", () => {
		expect(findGenerateur(CHAUDIERE_COMBUSTION.id, ECS)).toBe(
			CHAUDIERE_COMBUSTION,
		);
		expect(findGenerateur(CHAUFFE_EAU_ELECTRIQUE.id, ECS)).toBe(
			CHAUFFE_EAU_ELECTRIQUE,
		);
	});
	it("findGenerateur lève EntityNotFoundError si absent", () => {
		expect(() => findGenerateur(ID_INCONNU, ECS)).toThrow(EntityNotFoundError);
	});
	it("findInstallation retrouve l'installation par id", () => {
		expect(findInstallation(INSTALLATION_SOLAIRE.id, ECS)).toBe(
			INSTALLATION_SOLAIRE,
		);
	});
	it("findInstallation lève EntityNotFoundError si absent", () => {
		expect(() => findInstallation(ID_INCONNU, ECS)).toThrow(
			EntityNotFoundError,
		);
	});
	it("findInstallationBySysteme retrouve l'installation contenant le système", () => {
		expect(findInstallationBySysteme(SYSTEME_STOCKAGE.id, ECS)).toBe(
			INSTALLATION_SOLAIRE,
		);
	});
	it("findInstallationBySysteme lève EntityNotFoundError si absent", () => {
		expect(() => findInstallationBySysteme(ID_INCONNU, ECS)).toThrow(
			EntityNotFoundError,
		);
	});
});
