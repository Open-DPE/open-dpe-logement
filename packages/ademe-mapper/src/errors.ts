import type { diagnostic } from "@open-dpe-logement/schemas";
import { ScopeError } from "@open-dpe-logement/utils";

/**
 * - `BAD_REQUEST` : Requête invalide
 * - `UNPROCESSABLE` : Requête non traitable
 */
export type PackageErrorCode = "BAD_REQUEST" | "UNPROCESSABLE";

export class PackageError extends ScopeError<PackageErrorCode> {
	/**
	 * Données mappées pour déboggage
	 */
	readonly data: diagnostic.DiagnosticSchema | null;

	constructor(
		code: PackageErrorCode,
		message: string,
		opts: {
			data?: diagnostic.DiagnosticSchema | undefined;
			cause?: unknown;
		} = {},
	) {
		super(code, message, { cause: opts.cause });
		this.data = opts.data ?? null;
	}
}
