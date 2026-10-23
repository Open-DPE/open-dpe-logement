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

export const ERROR_SCOPE = "OpenDpeLogementError";

export class ScopeError<C extends string = string> extends Error {
	override name = ERROR_SCOPE;

	constructor(
		readonly code: C,
		message: string,
		opts?: { cause?: unknown },
	) {
		super(message, opts);
	}
}

export const isScopeError = (e: unknown): e is ScopeError =>
	e instanceof Error &&
	e.name === ERROR_SCOPE &&
	typeof (e as any).code === "string";
