import { ScopeError } from "@open-dpe-logement/common";

/**
 * - `MALFORMED_XML` : document XML mal formé
 * - `INVALID_XML` : XML bien formé mais inexploitable
 */
export type PARSER_ERROR_CODE = "MALFORMED_XML" | "INVALID_XML";
export class ParserError extends ScopeError<PARSER_ERROR_CODE> {}
