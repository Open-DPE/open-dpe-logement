import { describe, expect, it } from "vitest";

import { TypeLiaison } from "../../src/enveloppe/pont-thermique/enums.js";

import {
	Liaison,
	LiaisonBaieMur,
	LiaisonPlancherBasMur,
	LiaisonPlancherHautMur,
	LiaisonPlancherIntermediaireMur,
	LiaisonPorteMur,
	LiaisonRefendMur,
	PontThermique,
	PontThermiquePerformance,
} from "../../src/enveloppe/pont-thermique/types.js";

import {
	isLiaisonBaieMur,
	isLiaisonPlancherBasMur,
	isLiaisonPlancherHautMur,
	isLiaisonPlancherIntermediaireMur,
	isLiaisonPorteMur,
	isLiaisonRefendMur,
} from "../../src/enveloppe/pont-thermique/guards.js";

import {
	LIAISON_BAIE_MUR,
	LIAISON_PLANCHER_BAS_MUR,
	LIAISON_PLANCHER_HAUT_MUR,
	LIAISON_PLANCHER_INTERMEDIAIRE_MUR,
	LIAISON_PORTE_MUR,
	LIAISON_REFEND_MUR,
	PONTS_THERMIQUES,
	withPerformance,
} from "./pont-thermique.fixtures.js";
import { expectGuard } from "./utils.js";

describe("Fixtures valides", () => {
	it("LIAISON_PLANCHER_BAS_MUR valide LiaisonPlancherBasMur", () => {
		expect(
			LiaisonPlancherBasMur.safeParse(LIAISON_PLANCHER_BAS_MUR).success,
		).toBe(true);
		expect(Liaison.safeParse(LIAISON_PLANCHER_BAS_MUR).success).toBe(true);
	});
	it("LIAISON_PLANCHER_HAUT_MUR valide LiaisonPlancherHautMur", () => {
		expect(
			LiaisonPlancherHautMur.safeParse(LIAISON_PLANCHER_HAUT_MUR).success,
		).toBe(true);
		expect(Liaison.safeParse(LIAISON_PLANCHER_HAUT_MUR).success).toBe(true);
	});
	it("LIAISON_BAIE_MUR valide LiaisonBaieMur", () => {
		expect(LiaisonBaieMur.safeParse(LIAISON_BAIE_MUR).success).toBe(true);
		expect(Liaison.safeParse(LIAISON_BAIE_MUR).success).toBe(true);
	});
	it("LIAISON_PORTE_MUR valide LiaisonPorteMur", () => {
		expect(LiaisonPorteMur.safeParse(LIAISON_PORTE_MUR).success).toBe(true);
		expect(Liaison.safeParse(LIAISON_PORTE_MUR).success).toBe(true);
	});
	it("LIAISON_REFEND_MUR valide LiaisonRefendMur", () => {
		expect(LiaisonRefendMur.safeParse(LIAISON_REFEND_MUR).success).toBe(true);
		expect(Liaison.safeParse(LIAISON_REFEND_MUR).success).toBe(true);
	});
	it("LIAISON_PLANCHER_INTERMEDIAIRE_MUR valide LiaisonPlancherIntermediaireMur", () => {
		expect(
			LiaisonPlancherIntermediaireMur.safeParse(
				LIAISON_PLANCHER_INTERMEDIAIRE_MUR,
			).success,
		).toBe(true);
		expect(Liaison.safeParse(LIAISON_PLANCHER_INTERMEDIAIRE_MUR).success).toBe(
			true,
		);
	});
	it.each(PONTS_THERMIQUES.map((pt) => [pt.liaison.type, pt] as const))(
		"pont thermique %s valide PontThermique",
		(_, value) => {
			expect(PontThermique.safeParse(value).success).toBe(true);
			expect(
				PontThermiquePerformance.safeParse(withPerformance(value)).success,
			).toBe(true);
		},
	);
});

describe("Guards", () => {
	const build = (type: TypeLiaison) =>
		({ ...LIAISON_REFEND_MUR, type }) as Liaison;
	const TYPES = TypeLiaison.options;

	it("isLiaisonPlancherBasMur", () => {
		expect(isLiaisonPlancherBasMur(LIAISON_PLANCHER_BAS_MUR)).toBe(true);
		expect(isLiaisonPlancherBasMur(LIAISON_PLANCHER_HAUT_MUR)).toBe(false);
		expectGuard(isLiaisonPlancherBasMur, build, TYPES, ["plancher_bas_mur"]);
	});
	it("isLiaisonPlancherHautMur", () => {
		expect(isLiaisonPlancherHautMur(LIAISON_PLANCHER_HAUT_MUR)).toBe(true);
		expect(isLiaisonPlancherHautMur(LIAISON_PLANCHER_BAS_MUR)).toBe(false);
		expectGuard(isLiaisonPlancherHautMur, build, TYPES, ["plancher_haut_mur"]);
	});
	it("isLiaisonBaieMur", () => {
		expect(isLiaisonBaieMur(LIAISON_BAIE_MUR)).toBe(true);
		expect(isLiaisonBaieMur(LIAISON_PORTE_MUR)).toBe(false);
		expectGuard(isLiaisonBaieMur, build, TYPES, ["baie_mur"]);
	});
	it("isLiaisonPorteMur", () => {
		expect(isLiaisonPorteMur(LIAISON_PORTE_MUR)).toBe(true);
		expect(isLiaisonPorteMur(LIAISON_BAIE_MUR)).toBe(false);
		expectGuard(isLiaisonPorteMur, build, TYPES, ["porte_mur"]);
	});
	it("isLiaisonRefendMur", () => {
		expect(isLiaisonRefendMur(LIAISON_REFEND_MUR)).toBe(true);
		expect(isLiaisonRefendMur(LIAISON_PLANCHER_INTERMEDIAIRE_MUR)).toBe(false);
		expectGuard(isLiaisonRefendMur, build, TYPES, ["refend_mur"]);
	});
	it("isLiaisonPlancherIntermediaireMur", () => {
		expect(
			isLiaisonPlancherIntermediaireMur(LIAISON_PLANCHER_INTERMEDIAIRE_MUR),
		).toBe(true);
		expect(isLiaisonPlancherIntermediaireMur(LIAISON_REFEND_MUR)).toBe(false);
		expectGuard(isLiaisonPlancherIntermediaireMur, build, TYPES, [
			"plancher_intermediaire_mur",
		]);
	});
});
