import { ScopeError } from "@open-dpe-logement/utils";
import { ZodError } from "zod";

export class PackageError extends ScopeError {
	constructor(cause: ZodError) {
		super("UNPROCESSABLE", "Validation failed", { cause });
	}
}
