import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { PackageError } from "../src/errors.js";

describe("PackageError", () => {
	it("conserve l'erreur Zod en cause", () => {
		const cause = new ZodError([]);
		const error = new PackageError(cause);
		expect(error.code).toBe("ValidationError");
		expect(error.cause).toBe(cause);
		expect(error.issues).toBe(cause.issues);
		expect(error).toBeInstanceOf(Error);
	});
});
