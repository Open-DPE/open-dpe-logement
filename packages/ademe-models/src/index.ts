import {
	type Result,
	buildSuccess,
	buildFailure,
} from "@open-dpe-logement/utils";

import { DPE } from "./dpe/types.js";
import { Audit } from "./audit/types.js";
import { PackageError } from "./errors.js";

export * as common from "./common/index.js";
export * as dpe from "./dpe/index.js";
export * as audit from "./audit/index.js";
export * from "./errors.js";

export function parse(type: "dpe", data: unknown): Result<DPE>;

export function parse(type: "audit", data: unknown): Result<Audit>;

export function parse(
	type: "dpe" | "audit",
	data: unknown,
): Result<DPE> | Result<Audit>;

export function parse(
	type: "dpe" | "audit",
	data: unknown,
): Result<DPE> | Result<Audit> {
	switch (type) {
		case "dpe": {
			const result = DPE.safeParse(data);
			return result.success
				? buildSuccess(result.data)
				: buildFailure(new PackageError(result.error));
		}
		case "audit": {
			const result = Audit.safeParse(data);
			return result.success
				? buildSuccess(result.data)
				: buildFailure(new PackageError(result.error));
		}
	}
}
