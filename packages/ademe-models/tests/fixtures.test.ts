import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { audit, dpe } from "../src/index.js";
import { label } from "./helpers.js";

/**
 * Contrat testé ici, propre à `ademe-models` : les schémas valident
 * l'intégralité du corpus réel de fixtures de l'observatoire DPE-Audit
 * (`@open-dpe-logement/ademe-fixtures`), sans exception.
 *
 * `it.each` (plutôt qu'une boucle dans une unique `it`) pour que le rapport
 * de test nomme précisément la fixture en échec, et `safeParse` pour
 * afficher le détail des erreurs de validation.
 */

const dpes = (await loadFixtures("dpe")).map((fixture) => ({
	numero: label(fixture, "numero_dpe"),
	fixture,
}));

const audits = (await loadFixtures("audit")).map((fixture) => ({
	numero: label(fixture, "numero_audit"),
	fixture,
}));

describe("dpe.DPELogementExistant — corpus de fixtures DPE réelles", () => {
	it("couvre au moins une fixture (corpus non vide)", () => {
		expect(dpes.length).toBeGreaterThan(0);
	});

	it.each(dpes)("$numero : valide", ({ fixture }) => {
		const result = dpe.DPELogementExistant.safeParse(fixture);
		expect(result.success, result.error && z.prettifyError(result.error)).toBe(true);
	});
});

// Aucune fixture Audit à date : suite ignorée tant que le corpus est vide.
describe.skipIf(audits.length === 0)("audit.Audit — corpus de fixtures Audit réelles", () => {
	it.each(audits)("$numero : valide", ({ fixture }) => {
		const result = audit.Audit.safeParse(fixture);
		expect(result.success, result.error && z.prettifyError(result.error)).toBe(true);
	});
});
