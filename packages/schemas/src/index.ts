import {
	type Result,
	buildSuccess,
	buildFailure,
} from "@open-dpe-logement/utils";

import {
	type Diagnostic,
	type DiagnosticSchema,
	parseDiagnostic,
	serializeDiagnostic,
} from "./diagnostic/diagnostic.js";

import { PackageError } from "./errors.js";

export * from "./errors.js";
export { ISSUE_CODES, type IssueCode } from "./issues.js";
export * as common from "./common/index.js";
export * as batiment from "./batiment/index.js";
export * as chauffage from "./chauffage/index.js";
export * as diagnostic from "./diagnostic/index.js";
export * as ecs from "./ecs/index.js";
export * as enveloppe from "./enveloppe/index.js";
export * as generateur from "./generateur/index.js";
export * as production from "./production/index.js";
export * as refroidissement from "./refroidissement/index.js";
export * as ventilation from "./ventilation/index.js";

/** Donnée d'entrée d'un diagnostic, références non liées (format d'échange). */
export type DiagnosticData = DiagnosticSchema;

/**
 * Valide et normalise un diagnostic : contrôles de structure et de règles
 * métier, liaison des références.
 */
export function parse(data: unknown): Result<Diagnostic> {
	const result = parseDiagnostic(data);
	return result.success
		? buildSuccess(result.data)
		: buildFailure(new PackageError(result.error));
}

/**
 * Sérialise un diagnostic normalisé au format d'échange : inverse de `parse`.
 *
 * @throws {ZodError} si le diagnostic a été modifié et n'est plus valide
 */
export function serialize(data: Diagnostic): DiagnosticData {
	return serializeDiagnostic(data);
}
