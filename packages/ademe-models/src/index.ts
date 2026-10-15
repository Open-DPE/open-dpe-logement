import {
	type Result,
	buildSuccess,
	buildFailure,
} from "@open-dpe-logement/common";

import * as dpe from "./dpe/index.js";
import * as audit from "./audit/index.js";
import { ValidationError } from "./errors.js";

export * from "./errors.js";
export { dpe, audit };

export function parse(
	type: "dpe",
	data: unknown,
): Result<dpe.DPELogementExistant>;

export function parse(type: "audit", data: unknown): Result<audit.Audit>;

export function parse(
	type: "dpe" | "audit",
	data: unknown,
): Result<dpe.DPELogementExistant> | Result<audit.Audit>;

export function parse(
	type: "dpe" | "audit",
	data: unknown,
): Result<dpe.DPELogementExistant> | Result<audit.Audit> {
	switch (type) {
		case "dpe": {
			const result = dpe.DPELogementExistant.safeParse(data);
			return result.success
				? buildSuccess(result.data)
				: buildFailure(new ValidationError(result.error));
		}
		case "audit": {
			const result = audit.Audit.safeParse(data);
			return result.success
				? buildSuccess(result.data)
				: buildFailure(new ValidationError(result.error));
		}
	}
}
