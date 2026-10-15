import { describe, expect, it } from "vitest";
import { loadFixtures } from "../src/index.js";

/**
 * Contrat testé : les fixtures sont exposées brutes, sans traitement. Les
 * vérifications portent sur l'intégrité du corpus (nommage, contenu), jamais
 * sur sa conformité aux schémas ADEME (responsabilité d'`ademe-models`).
 */

/** Format d'un numéro DPE ADEME (ex. `2100E0876123B`). */
const NUMERO_DPE = /^\d{4}E\d{7}[A-Z]$/;

describe("loadFixtures('dpe')", async () => {
	const fixtures = await loadFixtures("dpe");

	it("expose au moins une fixture", () => {
		expect(fixtures.length).toBeGreaterThan(0);
	});

	it("trie les fixtures par identifiant", () => {
		const ids = fixtures.map((fixture) => fixture.id);
		expect(ids).toEqual([...ids].sort());
	});

	it("expose des identifiants uniques", () => {
		const ids = fixtures.map((fixture) => fixture.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it.each(fixtures.map((fixture) => [fixture.id, fixture]))(
		"%s : identifiant au format numero_dpe, cohérent avec le contenu XML",
		(id, fixture) => {
			expect(id).toMatch(NUMERO_DPE);
			// Le nom de fichier fait foi pour l'identifiant : il doit
			// correspondre au <numero_dpe> déclaré dans le document.
			expect(fixture.xml).toContain(`<numero_dpe>${id}</numero_dpe>`);
		},
	);
});

describe("loadFixtures('audit')", async () => {
	const fixtures = await loadFixtures("audit");

	// Corpus Audit vide à date : le dossier doit exister (`.gitkeep`) pour
	// que le chargement renvoie une liste vide plutôt que lever ENOENT.
	it("se charge sans erreur", () => {
		expect(Array.isArray(fixtures)).toBe(true);
	});

	it("expose des identifiants uniques", () => {
		const ids = fixtures.map((fixture) => fixture.id);
		expect(new Set(ids).size).toBe(ids.length);
	});
});
