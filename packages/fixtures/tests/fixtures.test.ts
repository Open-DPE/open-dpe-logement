import { describe, expect, it } from "vitest";
import {
	parseDiagnostic,
	serializeDiagnostic,
} from "@open-dpe-logement/schemas";
import { type Fixture, loadFixtures } from "../src/index.js";

/** Chargement, sur un échantillon du corpus réel. */

const DPE = await loadFixtures({ size: 20 });
const AUDIT = await loadFixtures({ type: "audit", size: 20 });

describe.each<[string, Fixture[]]>([
	["dpe", DPE],
	["audit", AUDIT],
])("loadFixtures — %s", (type, fixtures) => {
	it("retient le nombre demandé", () => {
		expect(fixtures).toHaveLength(20);
		expect(fixtures.every((fixture) => fixture.type === type)).toBe(true);
	});

	it("expose des diagnostics distincts", () => {
		const references = fixtures.map(({ diagnostic }) => diagnostic.reference);
		expect(new Set(references).size).toBe(fixtures.length);
	});

	it("expose des diagnostics valides et normalisés", () => {
		for (const { diagnostic } of fixtures) {
			// Une donnée non normalisée n'aurait pas d'entités liées
			const systemes = diagnostic.ecs.installations.flatMap(
				(installation) => installation.systemes,
			);
			expect(systemes.length).toBeGreaterThan(0);
			for (const { generateur } of systemes) {
				expect(diagnostic.generateurs).toContain(generateur);
			}
			expect(parseDiagnostic(serializeDiagnostic(diagnostic))).toEqual(
				diagnostic,
			);
		}
	});
});

describe("Source", () => {
	it("est le DPE converti", () => {
		for (const { id, version, source } of DPE) {
			expect(source.numero_dpe).toBe(id);
			expect(source.enum_version_id).toBe(version);
		}
	});

	it("est l'Audit et le logement convertis", () => {
		for (const { id, version, scenario, etape, source } of AUDIT) {
			const { audit, logement } = source;
			expect(audit.numero_audit).toBe(id);
			expect(audit.enum_version_audit_id).toBe(version);
			expect(audit.logement_collection).toContain(logement);
			expect(logement.caracteristique_generale).toMatchObject({
				enum_scenario_id: scenario,
				enum_etape_id: etape,
			});
		}
	});
});

describe("Critères", () => {
	// Versions présentes dans l'échantillon : le corpus est régénérable
	it("retient les versions demandées", async () => {
		const { version } = DPE[0]!;
		const fixtures = await loadFixtures({ size: 2, versions: [version] });
		expect(fixtures.map((fixture) => fixture.version)).toEqual([
			version,
			version,
		]);
	});

	it("retient les versions d'Audit demandées", async () => {
		const { version } = AUDIT[0]!;
		const fixtures = await loadFixtures({
			type: "audit",
			size: 2,
			versions: [version],
		});
		expect(fixtures.map((fixture) => fixture.version)).toEqual([
			version,
			version,
		]);
	});

	it("retient les fixtures filtrées", async () => {
		const fixtures = await loadFixtures({
			type: "audit",
			size: 3,
			filter: ({ scenario, etape }) => scenario === "0" && etape === "0",
		});
		expect(new Set(fixtures.map(({ id }) => id)).size).toBe(3);
		for (const { scenario, etape } of fixtures) {
			expect([scenario, etape]).toEqual(["0", "0"]);
		}
	});
});
