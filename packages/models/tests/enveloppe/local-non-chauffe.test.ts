import { describe, expect, it } from "vitest";

import { TypeLocalNonChauffe } from "../../src/enveloppe/local-non-chauffe/enums.js";

import {
	EspaceTamponSolarise,
	LocalNonChauffe,
	LocalNonChauffeAutre,
	LocalNonChauffePerformance,
} from "../../src/enveloppe/local-non-chauffe/types.js";

import {
	isEspaceTamponSolarise,
	isLocalNonChauffeAutre,
} from "../../src/enveloppe/local-non-chauffe/guards.js";

import {
	Baie,
	BaieAutre,
	BaiePerformance,
	BaieVitree,
	PositionHorizontale,
	PositionVerticale,
} from "../../src/enveloppe/local-non-chauffe/baie/types.js";

import {
	isBaieAutre,
	isBaieVitree,
	isPositionHorizontale,
	isPositionVerticale,
} from "../../src/enveloppe/local-non-chauffe/baie/guards.js";

import {
	Paroi,
	ParoiPerformance,
} from "../../src/enveloppe/local-non-chauffe/paroi/types.js";

import { TypeVitrage } from "../../src/enveloppe/baie/enums.js";

import {
	ESPACE_TAMPON_SOLARISE,
	LNC_BAIE_AUTRE,
	LNC_BAIE_VITREE,
	LNC_PAROI,
	LNC_POSITION_HORIZONTALE,
	LNC_POSITION_VERTICALE,
	LOCAL_NON_CHAUFFE,
	withBaiePerformance,
	withParoiPerformance,
	withPerformance,
} from "./local-non-chauffe.fixtures.js";
import { expectCustomIssue, expectGuard } from "./utils.js";

describe("Fixtures valides", () => {
	it("LNC_PAROI valide Paroi", () => {
		expect(Paroi.safeParse(LNC_PAROI).success).toBe(true);
		expect(
			ParoiPerformance.safeParse(withParoiPerformance(LNC_PAROI)).success,
		).toBe(true);
	});
	it("LNC_POSITION_VERTICALE valide PositionVerticale", () => {
		expect(PositionVerticale.safeParse(LNC_POSITION_VERTICALE).success).toBe(
			true,
		);
	});
	it("LNC_POSITION_HORIZONTALE valide PositionHorizontale", () => {
		expect(
			PositionHorizontale.safeParse(LNC_POSITION_HORIZONTALE).success,
		).toBe(true);
	});
	it("LNC_BAIE_AUTRE valide BaieAutre", () => {
		expect(BaieAutre.safeParse(LNC_BAIE_AUTRE).success).toBe(true);
		expect(Baie.safeParse(LNC_BAIE_AUTRE).success).toBe(true);
		expect(
			BaiePerformance.safeParse(withBaiePerformance(LNC_BAIE_AUTRE)).success,
		).toBe(true);
	});
	it("LNC_BAIE_VITREE valide BaieVitree", () => {
		expect(BaieVitree.safeParse(LNC_BAIE_VITREE).success).toBe(true);
		expect(Baie.safeParse(LNC_BAIE_VITREE).success).toBe(true);
		expect(
			BaiePerformance.safeParse(withBaiePerformance(LNC_BAIE_VITREE)).success,
		).toBe(true);
	});
	it("LOCAL_NON_CHAUFFE valide LocalNonChauffeAutre", () => {
		expect(LocalNonChauffeAutre.safeParse(LOCAL_NON_CHAUFFE).success).toBe(
			true,
		);
		expect(LocalNonChauffe.safeParse(LOCAL_NON_CHAUFFE).success).toBe(true);
		expect(
			LocalNonChauffePerformance.safeParse(withPerformance(LOCAL_NON_CHAUFFE))
				.success,
		).toBe(true);
	});
	it("ESPACE_TAMPON_SOLARISE valide EspaceTamponSolarise", () => {
		expect(EspaceTamponSolarise.safeParse(ESPACE_TAMPON_SOLARISE).success).toBe(
			true,
		);
		expect(LocalNonChauffe.safeParse(ESPACE_TAMPON_SOLARISE).success).toBe(
			true,
		);
		expect(
			LocalNonChauffePerformance.safeParse(
				withPerformance(ESPACE_TAMPON_SOLARISE),
			).success,
		).toBe(true);
	});
});

describe("Guards", () => {
	const buildLnc = (type: TypeLocalNonChauffe) =>
		({ ...LOCAL_NON_CHAUFFE, type }) as LocalNonChauffe;
	const buildBaie = (type_vitrage: TypeVitrage | null) =>
		({ ...LNC_BAIE_AUTRE, type_vitrage }) as Baie;
	const VITRAGES = [...TypeVitrage.options, null];

	it("isEspaceTamponSolarise", () => {
		expect(isEspaceTamponSolarise(ESPACE_TAMPON_SOLARISE)).toBe(true);
		expect(isEspaceTamponSolarise(LOCAL_NON_CHAUFFE)).toBe(false);
		expectGuard(isEspaceTamponSolarise, buildLnc, TypeLocalNonChauffe.options, [
			"espace_tampon_solarise",
		]);
	});
	it("isLocalNonChauffeAutre", () => {
		expect(isLocalNonChauffeAutre(LOCAL_NON_CHAUFFE)).toBe(true);
		expect(isLocalNonChauffeAutre(ESPACE_TAMPON_SOLARISE)).toBe(false);
		expectGuard(
			isLocalNonChauffeAutre,
			buildLnc,
			TypeLocalNonChauffe.options,
			TypeLocalNonChauffe.options.filter((o) => o !== "espace_tampon_solarise"),
		);
	});
	it("baie.isPositionVerticale", () => {
		expect(isPositionVerticale(LNC_POSITION_VERTICALE)).toBe(true);
		expect(isPositionVerticale(LNC_POSITION_HORIZONTALE)).toBe(false);
	});
	it("baie.isPositionHorizontale", () => {
		expect(isPositionHorizontale(LNC_POSITION_HORIZONTALE)).toBe(true);
		expect(isPositionHorizontale(LNC_POSITION_VERTICALE)).toBe(false);
	});
	it("baie.isBaieVitree", () => {
		expect(isBaieVitree(LNC_BAIE_VITREE)).toBe(true);
		expect(isBaieVitree(LNC_BAIE_AUTRE)).toBe(false);
		expectGuard(isBaieVitree, buildBaie, VITRAGES, [
			"brique_verre",
			"polycarbonate",
		]);
	});
	it("baie.isBaieAutre", () => {
		expect(isBaieAutre(LNC_BAIE_AUTRE)).toBe(true);
		expect(isBaieAutre(LNC_BAIE_VITREE)).toBe(false);
		expectGuard(isBaieAutre, buildBaie, VITRAGES, [
			"simple_vitrage",
			"double_vitrage",
			"double_vitrage_fe",
			"triple_vitrage",
			"triple_vitrage_fe",
			null,
		]);
	});
});

describe("Règles métier", () => {
	// Règle : un local non chauffé doit avoir au moins une paroi ou une baie
	it("rejette un local sans paroi ni baie", () => {
		const value = { ...LOCAL_NON_CHAUFFE, parois: [], baies: [] };
		expectCustomIssue(LocalNonChauffe.safeParse(value), []);
	});
	it("rejette un local calculé sans paroi ni baie", () => {
		const value = withPerformance({
			...LOCAL_NON_CHAUFFE,
			parois: [],
			baies: [],
		});
		expectCustomIssue(LocalNonChauffePerformance.safeParse(value), []);
	});
	it("accepte un local sans paroi avec une baie (cas limite)", () => {
		const value = { ...LOCAL_NON_CHAUFFE, parois: [], baies: [LNC_BAIE_AUTRE] };
		expect(LocalNonChauffe.safeParse(value).success).toBe(true);
	});
});
