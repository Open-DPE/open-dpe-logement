export const ERROR_SCOPE = "OpenDpeLogementError";

export abstract class ScopeError<C extends string = string> extends Error {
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
