import { describe, expect, it } from "vitest";
import {
	interpolation,
	moyenne,
	moyennePonderee,
} from "../../src/mecanisms/index.js";

describe("moyenne", () => {
	it("moyenne les valeurs", () => {
		expect(moyenne(1, 2, 3)).toBe(2);
	});

	it("vaut 0 sans valeur", () => {
		expect(moyenne()).toBe(0);
	});
});

describe("moyennePonderee", () => {
	it("pondère les valeurs", () => {
		expect(moyennePonderee({ values: [1, 4], weights: [2, 1] })).toBe(2);
	});

	it("vaut 0 sans valeur", () => {
		expect(moyennePonderee({ values: [], weights: [] })).toBe(0);
	});

	it("lève une erreur si les longueurs diffèrent ou si les poids sont nuls", () => {
		expect(() => moyennePonderee({ values: [1], weights: [] })).toThrow(
			/1 valeurs pour 0 poids/,
		);
		expect(() => moyennePonderee({ values: [1], weights: [0] })).toThrow(
			/somme des poids est nulle/,
		);
	});
});

describe("interpolation linéaire", () => {
	// Points non triés
	const points = [
		{ x: 20, y: 200 },
		{ x: 10, y: 100 },
		{ x: 30, y: 500 },
	];

	it.each([
		[10, 100],
		[15, 150],
		[25, 350],
	])("x = %d : %d", (x, attendu) => {
		expect(interpolation({ x, points })).toBe(attendu);
	});

	it("extrapole hors des bornes", () => {
		expect(interpolation({ x: 0, points })).toBe(0);
		expect(interpolation({ x: 40, points })).toBe(800);
	});

	it("requiert deux points, sauf correspondance exacte", () => {
		expect(interpolation({ x: 10, points: [{ x: 10, y: 1 }] })).toBe(1);
		expect(() => interpolation({ x: 5, points: [{ x: 10, y: 1 }] })).toThrow(
			/au moins deux/,
		);
	});
});

describe("interpolation bilinéaire", () => {
	// q = x + 10y
	const points = [0, 10, 20].flatMap((x) =>
		[0, 1].map((y) => ({ x, y, q: x + 10 * y })),
	);

	it.each([
		[10, 1, 20],
		[5, 0.5, 10],
		[15, 0.25, 17.5],
	])("(%d, %d) : %d", (x, y, attendu) => {
		expect(interpolation({ x, y, points })).toBeCloseTo(attendu, 10);
	});

	it("extrapole hors de la grille", () => {
		expect(interpolation({ x: 30, y: 2, points })).toBeCloseTo(50, 10);
	});

	it("lève une erreur si la grille est incomplète", () => {
		expect(() =>
			interpolation({ x: 5, y: 0.5, points: points.slice(0, 3) }),
		).toThrow(/au moins quatre/);
		expect(() =>
			interpolation({ x: 5, y: 0.5, points: points.slice(1) }),
		).toThrow(/absent de la grille/);
	});
});
