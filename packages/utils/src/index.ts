import { ScopeError } from "./errors.js";

export * from "./errors.js";

export type Success<T> = {
	success: true;
	data: T;
};

export type Failure = {
	success: false;
	error: ScopeError;
};

export function buildSuccess<T>(data: T): Success<T> {
	return { success: true, data };
}

export function buildFailure(error: ScopeError): Failure {
	return { success: false, error };
}

export type Result<T> = Success<T> | Failure;
