import { describe, expect, it } from "vitest";
import { parse, ValidationError } from "../src/index.js";
import { DIAGNOSTIC } from "./diagnostic/diagnostic.fixtures.js";

describe("parse", () => {
	it("retourne le diagnostic validé", () => {
		expect(parse(DIAGNOSTIC).success).toBe(true);
	});
	it("retourne une ValidationError sur une donnée invalide", () => {
		const result = parse({});
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error).toBeInstanceOf(ValidationError);
			expect((result.error as ValidationError).issues.length).toBeGreaterThan(
				0,
			);
		}
	});
});
