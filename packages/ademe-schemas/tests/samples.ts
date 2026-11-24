import type { z } from "zod";
import * as a20 from "../src/audit/audit.v2.0.js";
import * as a21 from "../src/audit/audit.v2.1.js";
import * as a22 from "../src/audit/audit.v2.2.js";
import * as a23 from "../src/audit/audit.v2.3.js";
import * as a24 from "../src/audit/audit.v2.4.js";
import * as a25 from "../src/audit/audit.v2.5.js";
import * as d2 from "../src/dpe/dpe.v2.js";
import * as d22 from "../src/dpe/dpe.v2.2.js";
import * as d23 from "../src/dpe/dpe.v2.3.js";
import * as d24 from "../src/dpe/dpe.v2.4.js";
import * as d25 from "../src/dpe/dpe.v2.5.js";
import * as d26 from "../src/dpe/dpe.v2.6.js";

/**
 * Données synthétiques : champs requis de chaque schéma, au format source (sans
 * discriminant à la racine).
 *
 * Elles éprouvent `parseDPE` et `parseAudit`, non la conformité des schémas aux
 * données réelles (cf. `fixtures.test.ts`).
 */

const AUDIT_SCHEMAS = {
	"2.0": a20.Audit,
	"2.1": a21.Audit,
	"2.2": a22.Audit,
	"2.3": a23.Audit,
	"2.4": a24.Audit,
	"2.5": a25.Audit,
};

const DPE_SCHEMAS = {
	"2": d2.DPE,
	"2.1": d2.DPE,
	"2.2": d22.DPE,
	"2.3": d23.DPE,
	"2.4": d24.DPE,
	"2.5": d25.DPE,
	"2.6": d26.DPE,
};

type AuditVersion = keyof typeof AUDIT_SCHEMAS;
type DPEVersion = keyof typeof DPE_SCHEMAS;

export const AUDIT_VERSIONS = Object.keys(AUDIT_SCHEMAS) as AuditVersion[];
export const DPE_VERSIONS = Object.keys(DPE_SCHEMAS) as DPEVersion[];

const NUMERO_AUDIT = "A23001234567B";

/** Donnée minimale valide d'un schéma : champs optionnels omis. */
function sample(schema: z.core.$ZodType, key = ""): unknown {
	const def = (schema as z.core.$ZodTypes)._zod.def;
	switch (def.type) {
		case "object":
			return Object.fromEntries(
				Object.entries(def.shape)
					.filter(([, field]) => field._zod.optin !== "optional")
					.map(([name, field]) => [name, sample(field, name)]),
			);
		case "array": {
			const minimums = (def.checks ?? []).map(({ _zod }) =>
				"minimum" in _zod.def ? Number(_zod.def.minimum) : 0,
			);
			return Array.from({ length: Math.max(0, ...minimums) }, () =>
				sample(def.element),
			);
		}
		case "enum":
			return Object.values(def.entries)[0];
		case "nullable":
			return null;
		case "boolean":
			return true;
		case "number":
			return 1;
		case "string":
			return key === "numero_audit" ? NUMERO_AUDIT : "2024-01-01";
		default:
			throw new Error(`Type non géré : ${def.type} (${key})`);
	}
}

type Source = Record<string, unknown> & {
	administratif: Record<string, unknown>;
};

/** Donnée source : version portée par `administratif`, et non par la racine. */
function source(
	schema: z.core.$ZodType,
	discriminant: "enum_version_id" | "enum_version_audit_id",
	version: string,
): Source {
	const data = sample(schema) as Source;
	delete data[discriminant];
	data.administratif[discriminant] = version;
	return data;
}

export const sampleAudit = (version: AuditVersion): Source =>
	source(AUDIT_SCHEMAS[version], "enum_version_audit_id", version);

export const sampleDPE = (version: DPEVersion): Source =>
	source(DPE_SCHEMAS[version], "enum_version_id", version);

/** Bloc `dpe_immeuble` avec un logement visité, au format de la version. */
const immeuble = (schema: {
	shape: {
		dpe_immeuble: (typeof a25.Audit | typeof d2.DPE)["shape"]["dpe_immeuble"];
	};
}) => {
	const { logement_visite_collection } = schema.shape.dpe_immeuble
		.unwrap()
		.unwrap().shape;
	return {
		logement_visite_collection: [sample(logement_visite_collection.element)],
	};
};

export const sampleAuditImmeuble = (version: AuditVersion) =>
	immeuble(AUDIT_SCHEMAS[version]);

export const sampleDPEImmeuble = (version: DPEVersion) =>
	immeuble(DPE_SCHEMAS[version] as typeof d2.DPE);
