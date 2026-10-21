import { ScopeError } from "@open-dpe-logement/common";

/**
 * - `UNSUPPORTED_VERSION` : version XSD source non supportée (DPE v2/v2.1)
 * - `SCENARIO_NOT_FOUND` : scénario absent de l'Audit source
 * - `MAPPING_ERROR` : donnée source incompatible (référence manquante...)
 * - `INVALID_DIAGNOSTIC` : diagnostic produit invalide (bug du mapper)
 */
export type ImportErrorCode =
	| "UNSUPPORTED_VERSION"
	| "SCENARIO_NOT_FOUND"
	| "MAPPING_ERROR"
	| "INVALID_DIAGNOSTIC";

export class ImportError extends ScopeError<ImportErrorCode> {}

export class MappingError extends ImportError {
	constructor(
		public readonly path: PropertyKey[],
		message: string,
	) {
		super("MAPPING_ERROR", message);
	}
}
