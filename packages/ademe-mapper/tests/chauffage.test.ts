import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import { type dpe, parse } from "@open-dpe-logement/ademe-models";
import type { diagnostic } from "@open-dpe-logement/schemas";
import { describe, expect, it } from "vitest";
import { PackageError, map } from "../src/index.js";

/**
 * Intermittence et découpage des installations de chauffage, vérifiés sur
 * des fixtures réelles représentatives. La donnée mappée est testée avant
 * validation : certaines fixtures sont rejetées pour des motifs étrangers au
 * chauffage (`EXPECTED_INVALID`, versions à références optionnelles).
 */

const fixtures = new Map(
	(await loadFixtures("dpe")).map((fixture) => [fixture.id, fixture.xml]),
);

/** Diagnostic mappé (non nécessairement valide) de la fixture `numero`. */
function mapFixture(numero: string): diagnostic.DiagnosticSchema {
	const xml = fixtures.get(numero);
	if (!xml) throw new Error(`Fixture introuvable : ${numero}`);
	const parsed = parseXML(xml);
	if (!parsed.success) throw parsed.error;
	const data = parse("dpe", parsed.data);
	if (!data.success) throw data.error;
	const result = map({ type: "dpe", data: data.data as dpe.DPE });
	if (result.success) return result.data;
	if (result.error instanceof PackageError && result.error.data)
		return result.error.data;
	throw result.error;
}

/** Résumé des installations : référence, surface et intermittence. */
const installations = (value: diagnostic.DiagnosticSchema) =>
	value.chauffage.installations.map(
		({ reference, surface, regulation, programmation }) => ({
			reference,
			surface,
			regulation,
			programmation,
		}),
	);

describe("Chauffage — intermittence", () => {
	it("découpe une installation dont les émetteurs ont des intermittences différentes", () => {
		// Plancher chauffant avec régulation pièce par pièce (sans robinet
		// thermostatique) et radiateurs avec robinets thermostatiques, sous une
		// même programmation centrale : deux zones distinctes.
		const value = mapFixture("2101E1042328P");
		expect(installations(value)).toEqual([
			{
				reference: "installation:0:0",
				surface: 83,
				regulation: "sans_detection_presence",
				programmation: "central_avec_minimum_temperature",
			},
			{
				reference: "installation:0:1",
				surface: 28,
				regulation: "absent",
				programmation: "central_avec_minimum_temperature",
			},
		]);
	});

	it("partage le générateur entre les installations découpées", () => {
		const value = mapFixture("2101E1042328P");
		const [premiere, seconde] = value.chauffage.installations;
		expect(premiere!.systemes[0]!.reference_generateur).toBe(
			seconde!.systemes[0]!.reference_generateur,
		);
		expect(premiere!.systemes[0]!.reference).not.toBe(
			seconde!.systemes[0]!.reference,
		);
	});

	it("répartit la surface au prorata des surfaces chauffées des émetteurs", () => {
		// Surface d'installation 123,42 m², émetteurs 65 + 40 m².
		const value = mapFixture("2268E2875418R");
		expect(installations(value)).toEqual([
			{
				reference: "installation:0:chauffage0:0",
				surface: 76.4,
				regulation: "absent",
				programmation: "central_avec_minimum_temperature",
			},
			{
				reference: "installation:0:chauffage0:1",
				surface: 47.02,
				regulation: "sans_detection_presence",
				programmation: "absent",
			},
		]);
	});

	it("ne découpe pas une installation base + appoint et retient l'intermittence de l'appoint", () => {
		// Base : deux émetteurs d'intermittences différentes. Appoint : poêle
		// (émission directe) sans équipement d'intermittence, couvrant toute la
		// surface.
		const value = mapFixture("2222E2295946N");
		const [installation] = value.chauffage.installations;
		expect(installation).toMatchObject({
			surface: 110.5,
			regulation: "absent",
			programmation: "absent",
		});
		expect(installation!.systemes).toHaveLength(2);
	});
});
