import { ScopeError } from "@open-dpe-logement/utils";

/**
 * - `HTTP_BAD_REQUEST` : 400
 * - `HTTP_UNAUTHORIZED` : 401, 403 (identifiants invalides)
 * - `HTTP_NOT_FOUND` : 404 (numéro DPE/Audit inconnu)
 * - `HTTP_TOO_MANY_REQUESTS` : 429 (quota dépassé)
 * - `HTTP_SERVER_ERROR` : 5xx
 * - `HTTP_ERROR` : tout autre statut non 200
 * - `HTTP_TIMEOUT` : délai `timeoutMs` dépassé (sans statut)
 * - `HTTP_NETWORK_ERROR` : erreur réseau, DNS... (sans statut)
 */
export const ErrorCode = {
	HTTP_BAD_REQUEST: "HTTP_BAD_REQUEST",
	HTTP_UNAUTHORIZED: "HTTP_UNAUTHORIZED",
	HTTP_NOT_FOUND: "HTTP_NOT_FOUND",
	HTTP_TOO_MANY_REQUESTS: "HTTP_TOO_MANY_REQUESTS",
	HTTP_SERVER_ERROR: "HTTP_SERVER_ERROR",
	HTTP_ERROR: "HTTP_ERROR",
	HTTP_TIMEOUT: "HTTP_TIMEOUT",
	HTTP_NETWORK_ERROR: "HTTP_NETWORK_ERROR",
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export class PackageError extends ScopeError<ErrorCode> {
	/** Statut HTTP de la réponse, `null` pour une erreur de transport. */
	readonly status: number | null;
	/** Raison fournie par l'API ADEME (`errorDetails.reason`), `null` si absente. */
	readonly reason: string | null;

	constructor(
		code: ErrorCode,
		message: string,
		opts: {
			status?: number | undefined;
			reason?: string | undefined;
			cause?: unknown;
		} = {},
	) {
		super(code, message, { cause: opts.cause });
		this.status = opts.status ?? null;
		this.reason = opts.reason ?? null;
	}
}
