import * as ademe from "@open-dpe-logement/ademe-models";
import * as models from "@open-dpe-logement/schemas";
import { type Result, buildFailure } from "@open-dpe-logement/utils";
import { type Context, buildContext } from "./context.js";
import { mapDiagnostic } from "./diagnostic/diagnostic.js";
import { PackageError } from "./errors.js";

export * from "./errors.js";

export type MapCommand = MapDPECommand | MapAuditCommand;

export type MapDPECommand = { type: "dpe"; data: ademe.dpe.DPE };

export type MapAuditCommand = {
	type: "audit";
	data: ademe.audit.Audit;
	scenario: ademe.common.ScenarioEnum;
	etape: ademe.common.EtapeEnum;
};

export function map(
	command: MapDPECommand,
): Result<models.diagnostic.Diagnostic>;

export function map(
	command: MapAuditCommand,
): Result<models.diagnostic.Diagnostic>;

export function map(command: MapCommand): Result<models.diagnostic.Diagnostic>;
export function map(command: MapCommand): Result<models.diagnostic.Diagnostic> {
	const { type } = command;
	let context: Context;

	switch (type) {
		case "dpe":
			context = buildContext({ ...command.data, type: "dpe" });
			break;

		case "audit": {
			const logement = command.data.logement_collection.find(
				({ caracteristique_generale }) =>
					caracteristique_generale.enum_scenario_id === command.scenario &&
					caracteristique_generale.enum_etape_id === command.etape,
			);

			if (!logement)
				return buildFailure(
					new PackageError(
						"BAD_REQUEST",
						`Scénario introuvable: ${command.scenario}`,
					),
				);

			context = buildContext({
				...command.data,
				logement: logement,
				type: "audit",
			});
		}
	}

	const data = mapDiagnostic(context);
	const result = models.parse(data);
	return result.success
		? result
		: buildFailure(
				new PackageError("UNPROCESSABLE", "Diagnostic invalide", {
					cause: result.error,
					data,
				}),
			);
}
