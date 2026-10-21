import { ScopeError } from "@open-dpe-logement/common";
import { ZodError } from "zod";

export class ValidationError extends ScopeError {
	constructor(cause: ZodError) {
		super("ValidationError", cause.message, { cause });
	}
}

export class EntityNotFoundError extends ScopeError {
	constructor(entityName: string, id: string) {
		super("EntityNotFoundError", `${entityName} with id ${id} not found`);
	}
}
