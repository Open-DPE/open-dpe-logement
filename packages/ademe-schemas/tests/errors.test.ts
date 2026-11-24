import { describe, expect, it } from "vitest";
import { z } from "zod";
import { audit, dpe, ValidationError } from "../src/index.js";
import { failure } from "./utils.js";

describe.each([
	["parseAudit", audit.parseAudit],
	["parseDPE", dpe.parseDPE],
])("ValidationError — %s", (_, parse) => {
	it("porte son propre nom", () => {
		expect(failure(parse, {}).name).toBe("ValidationError");
	});

	it("conserve l'erreur Zod en cause", () => {
		expect(failure(parse, {}).cause).toBeInstanceOf(z.ZodError);
	});

	it("liste les issues de la validation", () => {
		expect(failure(parse, {}).issues).not.toHaveLength(0);
	});
});

describe("ValidationError", () => {
	it("réduit chaque issue à son chemin complet et son message", () => {
		const result = z
			.object({ murs: z.array(z.object({ reference: z.string() })) })
			.safeParse({ murs: [{ reference: 1 }] });
		if (result.success) return expect.fail("succès inattendu");

		expect(new ValidationError(result.error).issues).toEqual([
			{
				path: ["murs", 0, "reference"],
				message: result.error.issues[0]?.message,
			},
		]);
	});
});
