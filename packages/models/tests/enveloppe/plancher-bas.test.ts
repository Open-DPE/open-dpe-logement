import { describe, expect, it } from "vitest";

import { Mitoyennete } from "../../src/enveloppe/common/enums.js";

import {
	PlancherBas,
	PlancherBasPerformance,
	Position,
	PositionAutres,
	PositionTerrePlein,
} from "../../src/enveloppe/plancher-bas/types.js";

import {
	isPositionAutres,
	isPositionTerrePlein,
} from "../../src/enveloppe/plancher-bas/guards.js";

import {
	PLANCHER_BAS,
	PLANCHER_BAS_LNC,
	POSITION_AUTRES,
	POSITION_TERRE_PLEIN,
	withPerformance,
} from "./plancher-bas.fixtures.js";
import { expectCustomIssue, expectGuard } from "./utils.js";

const TERRE_PLEIN: Mitoyennete[] = [
	"vide_sanitaire",
	"terre_plein",
	"sous_sol_non_chauffe",
];

describe("Fixtures valides", () => {
	it("POSITION_TERRE_PLEIN valide PositionTerrePlein", () => {
		expect(PositionTerrePlein.safeParse(POSITION_TERRE_PLEIN).success).toBe(
			true,
		);
		expect(Position.safeParse(POSITION_TERRE_PLEIN).success).toBe(true);
	});
	it("POSITION_AUTRES valide PositionAutres", () => {
		expect(PositionAutres.safeParse(POSITION_AUTRES).success).toBe(true);
		expect(Position.safeParse(POSITION_AUTRES).success).toBe(true);
	});
	it("PLANCHER_BAS valide PlancherBas", () => {
		expect(PlancherBas.safeParse(PLANCHER_BAS).success).toBe(true);
		expect(
			PlancherBasPerformance.safeParse(withPerformance(PLANCHER_BAS)).success,
		).toBe(true);
	});
	it("PLANCHER_BAS_LNC valide PlancherBas", () => {
		expect(PlancherBas.safeParse(PLANCHER_BAS_LNC).success).toBe(true);
		expect(
			PlancherBasPerformance.safeParse(withPerformance(PLANCHER_BAS_LNC))
				.success,
		).toBe(true);
	});
});

describe("Guards", () => {
	const buildPosition = (mitoyennete: Mitoyennete) =>
		({ ...POSITION_TERRE_PLEIN, mitoyennete }) as Position;

	it("isPositionTerrePlein", () => {
		expect(isPositionTerrePlein(POSITION_TERRE_PLEIN)).toBe(true);
		expect(isPositionTerrePlein(POSITION_AUTRES)).toBe(false);
		expectGuard(
			isPositionTerrePlein,
			buildPosition,
			Mitoyennete.options,
			TERRE_PLEIN,
		);
	});
	it("isPositionAutres", () => {
		expect(isPositionAutres(POSITION_AUTRES)).toBe(true);
		expect(isPositionAutres(POSITION_TERRE_PLEIN)).toBe(false);
		expectGuard(
			isPositionAutres,
			buildPosition,
			Mitoyennete.options,
			Mitoyennete.options.filter((o) => !TERRE_PLEIN.includes(o)),
		);
	});
});

describe("Règles métier", () => {
	describe("annee_renovation >= annee_construction", () => {
		it("rejette une rénovation antérieure à la construction", () => {
			const value = { ...PLANCHER_BAS, annee_renovation: 1989 };
			expectCustomIssue(PlancherBas.safeParse(value), ["annee_renovation"]);
			expectCustomIssue(
				PlancherBasPerformance.safeParse(withPerformance(value)),
				["annee_renovation"],
			);
		});
		it("accepte une rénovation l'année de construction (cas limite)", () => {
			const value = { ...PLANCHER_BAS, annee_renovation: 1990 };
			expect(PlancherBas.safeParse(value).success).toBe(true);
		});
	});

	describe("isolation.annee_installation >= annee_construction", () => {
		it("rejette une isolation antérieure à la construction", () => {
			const value = {
				...PLANCHER_BAS,
				isolation: { ...PLANCHER_BAS.isolation, annee_installation: 1989 },
			} as PlancherBas;
			expectCustomIssue(PlancherBas.safeParse(value), [
				"isolation",
				"annee_installation",
			]);
			expectCustomIssue(
				PlancherBasPerformance.safeParse(withPerformance(value)),
				["isolation", "annee_installation"],
			);
		});
		it("accepte une isolation l'année de construction (cas limite)", () => {
			const value = {
				...PLANCHER_BAS,
				isolation: { ...PLANCHER_BAS.isolation, annee_installation: 1990 },
			} as PlancherBas;
			expect(PlancherBas.safeParse(value).success).toBe(true);
		});
	});
});
