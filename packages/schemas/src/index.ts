import {
	type Result,
	buildSuccess,
	buildFailure,
} from "@open-dpe-logement/common";

import { Diagnostic, DiagnosticInput } from "./diagnostic/index.js";
import { ValidationError } from "./errors.js";

export * from "./errors.js";
export * as common from "./common/index.js";
export * as batiment from "./batiment/index.js";
export * as enveloppe from "./enveloppe/index.js";
export * as chauffage from "./chauffage/index.js";
export * as ecs from "./ecs/index.js";
export * as ventilation from "./ventilation/index.js";
export * as refroidissement from "./refroidissement/index.js";
export * as production from "./production/index.js";
export * as diagnostic from "./diagnostic/index.js";

export function parse(data: unknown): Result<Diagnostic> {
	const result = DiagnosticInput.safeParse(data);
	return result.success
		? buildSuccess(result.data)
		: buildFailure(new ValidationError(result.error));
}
