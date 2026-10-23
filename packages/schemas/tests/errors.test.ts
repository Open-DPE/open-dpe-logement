import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { EntityNotFoundError, ValidationError } from "../src/errors.js";

describe("EntityNotFoundError", () => {
	it("formate le message avec le nom de l'entité et l'id", () => {
		const error = new EntityNotFoundError("Mur", "abc-123");
		expect(error.message).toBe("Mur with id abc-123 not found");
		expect(error.code).toBe("EntityNotFoundError");
		expect(error).toBeInstanceOf(Error);
	});
});

describe("ValidationError", () => {
	it("conserve l'erreur Zod en cause", () => {
		const cause = new ZodError([]);
		const error = new ValidationError(cause);
		expect(error.code).toBe("ValidationError");
		expect(error.cause).toBe(cause);
	});
});
