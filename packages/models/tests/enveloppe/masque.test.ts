import { describe, expect, it } from "vitest";

import { TypeMasque } from "../../src/enveloppe/masque/enums.js";

import {
	Masque,
	MasqueLointain,
	MasqueLointainHomogene,
	MasqueLointainNonHomogene,
	MasquePerformance,
	MasqueProche,
	MasqueProcheBalconOuAuvent,
	MasqueProcheFondBalconOuLoggias,
	MasqueProcheParoiLaterale,
} from "../../src/enveloppe/masque/types.js";

import {
	isMasqueLointain,
	isMasqueLointainHomogene,
	isMasqueLointainNonHomogene,
	isMasqueProche,
	isMasqueProcheBalconOuAuvent,
	isMasqueProcheFondBalconOuLoggias,
	isMasqueProcheParoiLaterale,
} from "../../src/enveloppe/masque/guards.js";

import {
	MASQUE_LOINTAIN_HOMOGENE,
	MASQUE_LOINTAIN_NON_HOMOGENE,
	MASQUE_PROCHE_BALCON_OU_AUVENT,
	MASQUE_PROCHE_FOND_BALCON_OU_LOGGIAS,
	MASQUE_PROCHE_PAROI_LATERALE,
	withPerformance,
} from "./masque.fixtures.js";
import { expectGuard } from "./utils.js";

describe("Fixtures valides", () => {
	it("MASQUE_LOINTAIN_HOMOGENE valide MasqueLointainHomogene", () => {
		const value = MASQUE_LOINTAIN_HOMOGENE;
		expect(MasqueLointainHomogene.safeParse(value).success).toBe(true);
		expect(MasqueLointain.safeParse(value).success).toBe(true);
		expect(Masque.safeParse(value).success).toBe(true);
		expect(MasquePerformance.safeParse(withPerformance(value)).success).toBe(
			true,
		);
	});
	it("MASQUE_LOINTAIN_NON_HOMOGENE valide MasqueLointainNonHomogene", () => {
		const value = MASQUE_LOINTAIN_NON_HOMOGENE;
		expect(MasqueLointainNonHomogene.safeParse(value).success).toBe(true);
		expect(MasqueLointain.safeParse(value).success).toBe(true);
		expect(Masque.safeParse(value).success).toBe(true);
		expect(MasquePerformance.safeParse(withPerformance(value)).success).toBe(
			true,
		);
	});
	it("MASQUE_PROCHE_PAROI_LATERALE valide MasqueProcheParoiLaterale", () => {
		const value = MASQUE_PROCHE_PAROI_LATERALE;
		expect(MasqueProcheParoiLaterale.safeParse(value).success).toBe(true);
		expect(MasqueProche.safeParse(value).success).toBe(true);
		expect(Masque.safeParse(value).success).toBe(true);
		expect(MasquePerformance.safeParse(withPerformance(value)).success).toBe(
			true,
		);
	});
	it("MASQUE_PROCHE_FOND_BALCON_OU_LOGGIAS valide MasqueProcheFondBalconOuLoggias", () => {
		const value = MASQUE_PROCHE_FOND_BALCON_OU_LOGGIAS;
		expect(MasqueProcheFondBalconOuLoggias.safeParse(value).success).toBe(true);
		expect(MasqueProche.safeParse(value).success).toBe(true);
		expect(Masque.safeParse(value).success).toBe(true);
		expect(MasquePerformance.safeParse(withPerformance(value)).success).toBe(
			true,
		);
	});
	it("MASQUE_PROCHE_BALCON_OU_AUVENT valide MasqueProcheBalconOuAuvent", () => {
		const value = MASQUE_PROCHE_BALCON_OU_AUVENT;
		expect(MasqueProcheBalconOuAuvent.safeParse(value).success).toBe(true);
		expect(MasqueProche.safeParse(value).success).toBe(true);
		expect(Masque.safeParse(value).success).toBe(true);
		expect(MasquePerformance.safeParse(withPerformance(value)).success).toBe(
			true,
		);
	});
});

describe("Guards", () => {
	const build = (type: TypeMasque) =>
		({ ...MASQUE_LOINTAIN_HOMOGENE, type }) as Masque;
	const TYPES = TypeMasque.options;

	it("isMasqueLointain", () => {
		expect(isMasqueLointain(MASQUE_LOINTAIN_HOMOGENE)).toBe(true);
		expect(isMasqueLointain(MASQUE_PROCHE_BALCON_OU_AUVENT)).toBe(false);
		expectGuard(isMasqueLointain, build, TYPES, ["homogene", "non_homogene"]);
	});
	it("isMasqueProche", () => {
		expect(isMasqueProche(MASQUE_PROCHE_PAROI_LATERALE)).toBe(true);
		expect(isMasqueProche(MASQUE_LOINTAIN_NON_HOMOGENE)).toBe(false);
		expectGuard(isMasqueProche, build, TYPES, [
			"fond_balcon",
			"fond_et_flanc_loggias",
			"balcon_ou_auvent",
			"paroi_laterale_sans_obstacle_au_sud",
			"paroi_laterale_avec_obstacle_au_sud",
		]);
	});
	it("isMasqueLointainHomogene", () => {
		expect(isMasqueLointainHomogene(MASQUE_LOINTAIN_HOMOGENE)).toBe(true);
		expect(isMasqueLointainHomogene(MASQUE_LOINTAIN_NON_HOMOGENE)).toBe(false);
		expectGuard(isMasqueLointainHomogene, build, TYPES, ["homogene"]);
	});
	it("isMasqueLointainNonHomogene", () => {
		expect(isMasqueLointainNonHomogene(MASQUE_LOINTAIN_NON_HOMOGENE)).toBe(
			true,
		);
		expect(isMasqueLointainNonHomogene(MASQUE_LOINTAIN_HOMOGENE)).toBe(false);
		expectGuard(isMasqueLointainNonHomogene, build, TYPES, ["non_homogene"]);
	});
	it("isMasqueProcheParoiLaterale", () => {
		expect(isMasqueProcheParoiLaterale(MASQUE_PROCHE_PAROI_LATERALE)).toBe(
			true,
		);
		expect(isMasqueProcheParoiLaterale(MASQUE_PROCHE_BALCON_OU_AUVENT)).toBe(
			false,
		);
		expectGuard(isMasqueProcheParoiLaterale, build, TYPES, [
			"paroi_laterale_sans_obstacle_au_sud",
			"paroi_laterale_avec_obstacle_au_sud",
		]);
	});
	it("isMasqueProcheFondBalconOuLoggias", () => {
		expect(
			isMasqueProcheFondBalconOuLoggias(MASQUE_PROCHE_FOND_BALCON_OU_LOGGIAS),
		).toBe(true);
		expect(
			isMasqueProcheFondBalconOuLoggias(MASQUE_PROCHE_BALCON_OU_AUVENT),
		).toBe(false);
		expectGuard(isMasqueProcheFondBalconOuLoggias, build, TYPES, [
			"fond_balcon",
			"fond_et_flanc_loggias",
		]);
	});
	it("isMasqueProcheBalconOuAuvent", () => {
		expect(isMasqueProcheBalconOuAuvent(MASQUE_PROCHE_BALCON_OU_AUVENT)).toBe(
			true,
		);
		expect(
			isMasqueProcheBalconOuAuvent(MASQUE_PROCHE_FOND_BALCON_OU_LOGGIAS),
		).toBe(false);
		expectGuard(isMasqueProcheBalconOuAuvent, build, TYPES, [
			"balcon_ou_auvent",
		]);
	});
});
