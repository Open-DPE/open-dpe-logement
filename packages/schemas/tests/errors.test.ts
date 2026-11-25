import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { ValidationError } from "../src/errors.js";

describe("ValidationError", () => {
	it("expose le chemin et le message des issues, l'erreur Zod en cause", () => {
		const cause = new ZodError([
			{
				code: "custom",
				path: ["batiment", "annee_renovation"],
				message: "message",
				input: undefined,
			},
		]);
		const error = new ValidationError(cause);
		expect(error).toBeInstanceOf(Error);
		expect(error.name).toBe("ValidationError");
		expect(error.message).toBe("Données invalides");
		expect(error.cause).toBe(cause);
		expect(error.issues).toEqual([
			{ path: ["batiment", "annee_renovation"], message: "message" },
		]);
	});
});
