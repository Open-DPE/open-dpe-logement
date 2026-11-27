import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as api from "../src/index.js";
import type {
	Audit,
	Context,
	DPE,
	Diagnostic,
	DiagnosticDto,
	FetchXMLOptions,
	Issue,
	LogementAudit,
	Registry,
	Rule,
	RuleDef,
	RuleMeta,
	Scope,
} from "../src/index.js";

const EXPORTS = [
	"AdemeValidationError",
	"HttpError",
	"Scenario",
	"ValidationError",
	"batiment",
	"chauffage",
	"common",
	"createContext",
	"diagnostic",
	"ecs",
	"enveloppe",
	"fetchAudit",
	"fetchDPE",
	"generateur",
	"mapAudit",
	"mapDPE",
	"parseDiagnostic",
	"parseDiagnosticDto",
	"production",
	"refroidissement",
	"rules",
	"serializeDiagnostic",
	"ventilation",
];

// Contrat de types : vérifié par `npm run check-types`
export type Types = [
	Audit,
	Context,
	DPE,
	Diagnostic,
	DiagnosticDto,
	FetchXMLOptions,
	Issue,
	LogementAudit,
	Registry,
	Rule<unknown>,
	RuleDef,
	RuleMeta,
	Scope,
	api.Scenario,
	api.chauffage.systeme.Systeme,
];

const DIST = new URL("../dist/index.js", import.meta.url);

describe("API publique", () => {
	it("expose uniquement les exports du contrat", () => {
		expect(Object.keys(api).sort()).toEqual(EXPORTS);
	});

	it("distingue les erreurs de validation homonymes", () => {
		expect(api.AdemeValidationError).not.toBe(api.ValidationError);
	});

	// Vitest et TypeScript (`Bundler`) tolèrent des imports que Node refuse
	// (ex. extension absente). `turbo run test` compile le package au préalable.
	it.skipIf(!existsSync(DIST))(
		"se charge dans Node",
		{ timeout: 30_000 },
		() => {
			const script = `console.log(Object.keys(await import(${JSON.stringify(DIST.href)})).sort().join())`;
			const output = execFileSync(
				process.execPath,
				["--input-type=module", "--eval", script],
				{ encoding: "utf-8" },
			);
			expect(output.trim().split(",")).toEqual(EXPORTS);
		},
	);
});
