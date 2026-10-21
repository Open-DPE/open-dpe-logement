import { describe, expect, it } from "vitest";

import { Mitoyennete } from "../../src/enveloppe/common/enums.js";

import {
	Isolation,
	IsolationConnue,
	IsolationInconnue,
	Position,
	PositionAutres,
	PositionLocalNonChauffe,
	SansIsolation,
	TypeIsolationInconnue,
} from "../../src/enveloppe/common/types.js";

import {
	isIsolationConnue,
	isIsolationInconnue,
	isPositionAutres,
	isPositionLocalNonChauffe,
	isSansIsolation,
	isTypeIsolationInconnue,
} from "../../src/enveloppe/common/guards.js";

import {
	ISOLATION_CONNUE,
	ISOLATION_INCONNUE,
	POSITION_EXTERIEUR,
	POSITION_LOCAL_NON_CHAUFFE,
	SANS_ISOLATION,
	TYPE_ISOLATION_INCONNUE,
} from "./common.fixtures.js";
import { expectGuard } from "./utils.js";

describe("Fixtures valides", () => {
	it("POSITION_EXTERIEUR valide PositionAutres", () => {
		expect(PositionAutres.safeParse(POSITION_EXTERIEUR).success).toBe(true);
		expect(Position.safeParse(POSITION_EXTERIEUR).success).toBe(true);
	});
	it("POSITION_LOCAL_NON_CHAUFFE valide PositionLocalNonChauffe", () => {
		expect(
			PositionLocalNonChauffe.safeParse(POSITION_LOCAL_NON_CHAUFFE).success,
		).toBe(true);
		expect(Position.safeParse(POSITION_LOCAL_NON_CHAUFFE).success).toBe(true);
	});
	it("SANS_ISOLATION valide SansIsolation", () => {
		expect(SansIsolation.safeParse(SANS_ISOLATION).success).toBe(true);
		expect(Isolation.safeParse(SANS_ISOLATION).success).toBe(true);
	});
	it("ISOLATION_INCONNUE valide IsolationInconnue", () => {
		expect(IsolationInconnue.safeParse(ISOLATION_INCONNUE).success).toBe(true);
		expect(Isolation.safeParse(ISOLATION_INCONNUE).success).toBe(true);
	});
	it("TYPE_ISOLATION_INCONNUE valide TypeIsolationInconnue", () => {
		expect(
			TypeIsolationInconnue.safeParse(TYPE_ISOLATION_INCONNUE).success,
		).toBe(true);
		expect(Isolation.safeParse(TYPE_ISOLATION_INCONNUE).success).toBe(true);
	});
	it("ISOLATION_CONNUE valide IsolationConnue", () => {
		expect(IsolationConnue.safeParse(ISOLATION_CONNUE).success).toBe(true);
		expect(Isolation.safeParse(ISOLATION_CONNUE).success).toBe(true);
	});
});

describe("Guards", () => {
	const buildPosition = (mitoyennete: Mitoyennete) =>
		({ ...POSITION_EXTERIEUR, mitoyennete }) as Position;

	it("isPositionLocalNonChauffe", () => {
		expect(isPositionLocalNonChauffe(POSITION_LOCAL_NON_CHAUFFE)).toBe(true);
		expect(isPositionLocalNonChauffe(POSITION_EXTERIEUR)).toBe(false);
		expectGuard(isPositionLocalNonChauffe, buildPosition, Mitoyennete.options, [
			"local_non_chauffe",
		]);
	});
	it("isPositionAutres", () => {
		expect(isPositionAutres(POSITION_EXTERIEUR)).toBe(true);
		expect(isPositionAutres(POSITION_LOCAL_NON_CHAUFFE)).toBe(false);
		expectGuard(
			isPositionAutres,
			buildPosition,
			Mitoyennete.options,
			Mitoyennete.options.filter((o) => o !== "local_non_chauffe"),
		);
	});

	// Chaque guard d'isolation n'accepte que sa propre variante
	const ISOLATIONS = {
		SANS_ISOLATION,
		ISOLATION_INCONNUE,
		TYPE_ISOLATION_INCONNUE,
		ISOLATION_CONNUE,
	};
	const expectIsolationGuard = (
		guard: (value: Isolation) => boolean,
		expected: keyof typeof ISOLATIONS,
	) => {
		for (const [name, value] of Object.entries(ISOLATIONS)) {
			expect(guard(value), name).toBe(name === expected);
		}
	};

	it("isSansIsolation", () => {
		expectIsolationGuard(isSansIsolation, "SANS_ISOLATION");
	});
	it("isIsolationInconnue", () => {
		expectIsolationGuard(isIsolationInconnue, "ISOLATION_INCONNUE");
	});
	it("isTypeIsolationInconnue", () => {
		expectIsolationGuard(isTypeIsolationInconnue, "TYPE_ISOLATION_INCONNUE");
	});
	it("isIsolationConnue", () => {
		expectIsolationGuard(isIsolationConnue, "ISOLATION_CONNUE");
	});
});
