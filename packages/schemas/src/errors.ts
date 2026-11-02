import { ScopeError } from "@open-dpe-logement/common";
import type { ZodError } from "zod";

export type ValidationIssue = ZodError["issues"][number];

/**
 * Diagnostic invalide. `issues` liste les issues de structure (Zod) et de
 * règles métier (`code: "custom"`, code métier dans `params.code`).
 */
export class ValidationError extends ScopeError<"ValidationError"> {
	declare readonly cause: ZodError;
	readonly issues: readonly ValidationIssue[];

	constructor(cause: ZodError) {
		super("ValidationError", cause.message, { cause });
		this.issues = cause.issues;
	}
}
