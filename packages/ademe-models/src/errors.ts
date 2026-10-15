import { ScopeError } from "@open-dpe-logement/common";
import { ZodError } from "zod";

export class ValidationError extends ScopeError {
	constructor(cause: ZodError) {
		super("VALIDATION_ERROR", "Validation failed", { cause });
	}
}
