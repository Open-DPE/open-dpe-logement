import { expect } from "vitest";
import { ValidationError } from "../src/index.js";

/** `ValidationError` levée sur une donnée non conforme. */
export function failure(
	parse: (data: unknown) => unknown,
	data: unknown,
): ValidationError {
	try {
		parse(data);
	} catch (error) {
		if (error instanceof ValidationError) return error;
		throw error;
	}
	return expect.fail("succès inattendu");
}

/** Chemins des issues, triés. */
export const paths = (error: ValidationError): string[] =>
	error.issues.map(({ path }) => path.join(".")).sort();
