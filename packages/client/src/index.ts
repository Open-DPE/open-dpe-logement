export {
	type LogementAudit,
	fetchAudit,
	fetchDPE,
	mapAudit,
	mapDPE,
} from "./ademe.js";

export {
	type FetchXMLOptions,
	HttpError,
} from "@open-dpe-logement/ademe-client";

export {
	type Audit,
	type DPE,
	ValidationError as AdemeValidationError,
} from "@open-dpe-logement/ademe-schemas";

export {
	type Diagnostic,
	type DiagnosticDto,
	type Issue,
	ValidationError,
	parseDiagnostic,
	parseDiagnosticDto,
	serializeDiagnostic,
	batiment,
	chauffage,
	common,
	diagnostic,
	ecs,
	enveloppe,
	generateur,
	production,
	refroidissement,
	ventilation,
} from "@open-dpe-logement/schemas";

export {
	type Context,
	type Registry,
	type Rule,
	type RuleDef,
	type RuleMeta,
	type Scope,
	Scenario,
	createContext,
	rules,
} from "@open-dpe-logement/engine";
