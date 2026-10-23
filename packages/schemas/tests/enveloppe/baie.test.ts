import { describe, expect, it } from "vitest";

import { TypeBaie, TypeVitrage } from "../../src/enveloppe/baie/enums.js";

import {
	Baie,
	BaieBriqueVerre,
	BaieFenetreOuPorteFenetre,
	BaiePerformance,
	BaiePolycarbonate,
	Menuiserie,
	Position,
	PositionHorizontale,
	PositionVerticale,
	Vitrage,
	VitrageBriqueVerre,
	VitrageComplexe,
	VitrageFenetre,
	VitrageInconnu,
	VitragePolycarbonate,
	VitrageSimple,
	type VitrageBase,
} from "../../src/enveloppe/baie/types.js";

import {
	isBaieBriqueVerre,
	isBaieFenetreOuPorteFenetre,
	isBaiePolycarbonate,
	isPositionHorizontale,
	isPositionVerticale,
	isVitrageBriqueVerre,
	isVitrageComplexe,
	isVitrageInconnu,
	isVitragePolycarbonate,
	isVitrageSimple,
} from "../../src/enveloppe/baie/guards.js";

import {
	BAIE_BRIQUE_VERRE,
	BAIE_FENETRE,
	BAIE_LNC,
	BAIE_POLYCARBONATE,
	MENUISERIE,
	POSITION_HORIZONTALE,
	POSITION_LNC,
	POSITION_VERTICALE,
	VITRAGE_BRIQUE_VERRE,
	VITRAGE_COMPLEXE,
	VITRAGE_INCONNU,
	VITRAGE_POLYCARBONATE,
	VITRAGE_SIMPLE,
	withPerformance,
} from "./baie.fixtures.js";
import { expectGuard } from "./utils.js";

describe("Fixtures valides", () => {
	it("POSITION_VERTICALE valide PositionVerticale", () => {
		expect(PositionVerticale.safeParse(POSITION_VERTICALE).success).toBe(true);
		expect(Position.safeParse(POSITION_VERTICALE).success).toBe(true);
	});
	it("POSITION_LNC valide PositionVerticale", () => {
		expect(PositionVerticale.safeParse(POSITION_LNC).success).toBe(true);
		expect(Position.safeParse(POSITION_LNC).success).toBe(true);
	});
	it("POSITION_HORIZONTALE valide PositionHorizontale", () => {
		expect(PositionHorizontale.safeParse(POSITION_HORIZONTALE).success).toBe(
			true,
		);
		expect(Position.safeParse(POSITION_HORIZONTALE).success).toBe(true);
	});
	it("MENUISERIE valide Menuiserie", () => {
		expect(Menuiserie.safeParse(MENUISERIE).success).toBe(true);
	});
	it("VITRAGE_SIMPLE valide VitrageSimple", () => {
		expect(VitrageSimple.safeParse(VITRAGE_SIMPLE).success).toBe(true);
		expect(VitrageFenetre.safeParse(VITRAGE_SIMPLE).success).toBe(true);
		expect(Vitrage.safeParse(VITRAGE_SIMPLE).success).toBe(true);
	});
	it("VITRAGE_COMPLEXE valide VitrageComplexe", () => {
		expect(VitrageComplexe.safeParse(VITRAGE_COMPLEXE).success).toBe(true);
		expect(VitrageFenetre.safeParse(VITRAGE_COMPLEXE).success).toBe(true);
		expect(Vitrage.safeParse(VITRAGE_COMPLEXE).success).toBe(true);
	});
	it("VITRAGE_INCONNU valide VitrageInconnu", () => {
		expect(VitrageInconnu.safeParse(VITRAGE_INCONNU).success).toBe(true);
		expect(VitrageFenetre.safeParse(VITRAGE_INCONNU).success).toBe(true);
		expect(Vitrage.safeParse(VITRAGE_INCONNU).success).toBe(true);
	});
	it("VITRAGE_BRIQUE_VERRE valide VitrageBriqueVerre", () => {
		expect(VitrageBriqueVerre.safeParse(VITRAGE_BRIQUE_VERRE).success).toBe(
			true,
		);
		expect(Vitrage.safeParse(VITRAGE_BRIQUE_VERRE).success).toBe(true);
	});
	it("VITRAGE_POLYCARBONATE valide VitragePolycarbonate", () => {
		expect(VitragePolycarbonate.safeParse(VITRAGE_POLYCARBONATE).success).toBe(
			true,
		);
		expect(Vitrage.safeParse(VITRAGE_POLYCARBONATE).success).toBe(true);
	});
	it("BAIE_FENETRE valide BaieFenetreOuPorteFenetre", () => {
		expect(BaieFenetreOuPorteFenetre.safeParse(BAIE_FENETRE).success).toBe(
			true,
		);
		expect(Baie.safeParse(BAIE_FENETRE).success).toBe(true);
		expect(
			BaiePerformance.safeParse(withPerformance(BAIE_FENETRE)).success,
		).toBe(true);
	});
	it("BAIE_LNC valide BaieFenetreOuPorteFenetre", () => {
		expect(BaieFenetreOuPorteFenetre.safeParse(BAIE_LNC).success).toBe(true);
		expect(Baie.safeParse(BAIE_LNC).success).toBe(true);
		expect(BaiePerformance.safeParse(withPerformance(BAIE_LNC)).success).toBe(
			true,
		);
	});
	it("BAIE_BRIQUE_VERRE valide BaieBriqueVerre", () => {
		expect(BaieBriqueVerre.safeParse(BAIE_BRIQUE_VERRE).success).toBe(true);
		expect(Baie.safeParse(BAIE_BRIQUE_VERRE).success).toBe(true);
		expect(
			BaiePerformance.safeParse(withPerformance(BAIE_BRIQUE_VERRE)).success,
		).toBe(true);
	});
	it("BAIE_POLYCARBONATE valide BaiePolycarbonate", () => {
		expect(BaiePolycarbonate.safeParse(BAIE_POLYCARBONATE).success).toBe(true);
		expect(Baie.safeParse(BAIE_POLYCARBONATE).success).toBe(true);
		expect(
			BaiePerformance.safeParse(withPerformance(BAIE_POLYCARBONATE)).success,
		).toBe(true);
	});
});

describe("Guards", () => {
	const buildVitrage = (type: TypeVitrage | null) =>
		({ ...VITRAGE_INCONNU, type }) as Vitrage;
	const buildBaie = (type: TypeBaie) => ({ ...BAIE_FENETRE, type }) as Baie;
	const VITRAGES = [...TypeVitrage.options, null];

	it("isPositionVerticale", () => {
		expect(isPositionVerticale(POSITION_VERTICALE)).toBe(true);
		expect(isPositionVerticale(POSITION_HORIZONTALE)).toBe(false);
	});
	it("isPositionHorizontale", () => {
		expect(isPositionHorizontale(POSITION_HORIZONTALE)).toBe(true);
		expect(isPositionHorizontale(POSITION_VERTICALE)).toBe(false);
	});

	it("isVitrageSimple", () => {
		expect(isVitrageSimple(VITRAGE_SIMPLE)).toBe(true);
		expect(isVitrageSimple(VITRAGE_COMPLEXE)).toBe(false);
		expectGuard(isVitrageSimple, buildVitrage, VITRAGES, ["simple_vitrage"]);
	});
	it("isVitrageComplexe", () => {
		expect(isVitrageComplexe(VITRAGE_COMPLEXE)).toBe(true);
		expect(isVitrageComplexe(VITRAGE_SIMPLE)).toBe(false);
		expectGuard(isVitrageComplexe, buildVitrage, VITRAGES, [
			"double_vitrage",
			"double_vitrage_fe",
			"triple_vitrage",
			"triple_vitrage_fe",
		]);
	});
	it("isVitrageBriqueVerre", () => {
		expect(isVitrageBriqueVerre(VITRAGE_BRIQUE_VERRE)).toBe(true);
		expect(isVitrageBriqueVerre(VITRAGE_POLYCARBONATE)).toBe(false);
		expectGuard(isVitrageBriqueVerre, buildVitrage, VITRAGES, ["brique_verre"]);
	});
	it("isVitragePolycarbonate", () => {
		expect(isVitragePolycarbonate(VITRAGE_POLYCARBONATE)).toBe(true);
		expect(isVitragePolycarbonate(VITRAGE_BRIQUE_VERRE)).toBe(false);
		expectGuard(isVitragePolycarbonate, buildVitrage, VITRAGES, [
			"polycarbonate",
		]);
	});
	it("isVitrageInconnu", () => {
		expect(isVitrageInconnu(VITRAGE_INCONNU)).toBe(true);
		expect(isVitrageInconnu(VITRAGE_SIMPLE)).toBe(false);
		expectGuard(isVitrageInconnu, buildVitrage, VITRAGES, [null]);
	});

	it("isBaieBriqueVerre", () => {
		expect(isBaieBriqueVerre(BAIE_BRIQUE_VERRE)).toBe(true);
		expect(isBaieBriqueVerre(BAIE_FENETRE)).toBe(false);
		expectGuard(isBaieBriqueVerre, buildBaie, TypeBaie.options, [
			"brique_verre_pleine",
			"brique_verre_creuse",
		]);
	});
	it("isBaiePolycarbonate", () => {
		expect(isBaiePolycarbonate(BAIE_POLYCARBONATE)).toBe(true);
		expect(isBaiePolycarbonate(BAIE_BRIQUE_VERRE)).toBe(false);
		expectGuard(isBaiePolycarbonate, buildBaie, TypeBaie.options, [
			"polycarbonate",
		]);
	});
	it("isBaieFenetreOuPorteFenetre", () => {
		expect(isBaieFenetreOuPorteFenetre(BAIE_FENETRE)).toBe(true);
		expect(isBaieFenetreOuPorteFenetre(BAIE_POLYCARBONATE)).toBe(false);
		expectGuard(isBaieFenetreOuPorteFenetre, buildBaie, TypeBaie.options, [
			"fenetre_battante",
			"fenetre_coulissante",
			"porte_fenetre_coulissante",
			"porte_fenetre_battante",
		]);
	});
});
