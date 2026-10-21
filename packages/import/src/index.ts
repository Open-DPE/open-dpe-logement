import { type Result, buildFailure } from "@open-dpe-logement/common";
import * as from from "@open-dpe-logement/ademe-models";
import * as to from "@open-dpe-logement/schemas";
import { mapDiagnostic } from "./diagnostic/diagnostic.js";
import { resetIdRegistry } from "./common.js";
import { ImportError } from "./errors.js";

export * from "./errors.js";

type Props = DPEProps | AuditProps;

type DPEProps = {
	type: "dpe";
	data: from.dpe.DPE;
};

type AuditProps = {
	type: "audit";
	data: from.audit.Audit;
	scenario: from.common.ScenarioEnum;
};

export function transform(props: Props): Result<to.diagnostic.Diagnostic> {
	resetIdRegistry();

	let data: unknown;

	try {
		data = getData(props);
	} catch (e) {
		if (e instanceof ImportError) return buildFailure(e);
		else throw e;
	}

	const result = to.parse(data);
	if (result.success) return result;

	return buildFailure(
		new ImportError("INVALID_DIAGNOSTIC", "Diagnostic produit invalide", {
			cause: result.error,
		}),
	);
}

function getData(props: Props): unknown {
	switch (props.type) {
		case "dpe":
			return transformFromDPE(props.data);
		case "audit":
			return transformFromAudit(props);
	}
}

function transformFromDPE(data: DPEProps["data"]): unknown {
	if (from.dpe.isDPEv2(data))
		throw new ImportError(
			"UNSUPPORTED_VERSION",
			`Version non supportée: ${data.administratif.enum_version_id}`,
		);

	return mapDiagnostic({ type: "dpe", ...data });
}

function transformFromAudit(props: Omit<AuditProps, "type">): unknown {
	const logement = props.data.logement_collection.find(
		(logement) =>
			logement.caracteristique_generale.enum_scenario_id === props.scenario,
	);

	if (!logement)
		throw new ImportError(
			"SCENARIO_NOT_FOUND",
			`Scénario introuvable: ${props.scenario}`,
		);

	return mapDiagnostic({ type: "audit", ...props.data, logement });
}
