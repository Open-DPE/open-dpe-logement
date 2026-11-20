import { ScopeError } from "@open-dpe-logement/utils";

/**
 * - `MALFORMED_XML` : document XML mal formé
 * - `INVALID_XML` : XML bien formé mais inexploitable
 */
export const ErrorCode = {
	MALFORMED_XML: "MALFORMED_XML",
	INVALID_XML: "INVALID_XML",
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export class PackageError extends ScopeError<ErrorCode> {}
