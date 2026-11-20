import { describe, expect, it } from "vitest";
import { ParseError, capture, parseAll } from "../src/issues.js";

describe("capture", () => {
	it("renvoie le résultat de la normalisation", () => {
		expect(capture(() => 42)).toBe(42);
	});

	it("renvoie undefined sur une ParseError", () => {
		expect(
			capture(() => {
				throw new ParseError();
			}),
		).toBeUndefined();
	});

	it("relance toute autre exception", () => {
		expect(() =>
			capture(() => {
				throw new TypeError("bug");
			}),
		).toThrow(TypeError);
	});
});

describe("parseAll", () => {
	it("normalise tous les éléments", () => {
		expect(parseAll([1, 2, 3], (n) => n * 2)).toEqual([2, 4, 6]);
	});

	it("traite tous les éléments avant de lever une ParseError", () => {
		const traites: number[] = [];
		expect(() =>
			parseAll([1, 2, 3], (n) => {
				traites.push(n);
				if (n !== 2) throw new ParseError();
				return n;
			}),
		).toThrow(ParseError);
		expect(traites).toEqual([1, 2, 3]);
	});

	it("relance immédiatement une exception autre que ParseError", () => {
		const traites: number[] = [];
		expect(() =>
			parseAll([1, 2, 3], (n) => {
				traites.push(n);
				if (n === 2) throw new TypeError("bug");
				return n;
			}),
		).toThrow(TypeError);
		expect(traites).toEqual([1, 2]);
	});
});
