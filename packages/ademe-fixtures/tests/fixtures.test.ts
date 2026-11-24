import { describe, expect, it } from "vitest";
import { loadFixtures } from "../src/index.js";

/**
 * Contrat testé : les fixtures sont exposées brutes, sans traitement. Les
 * vérifications portent sur l'intégrité du corpus (nommage, contenu), jamais
 * sur sa conformité aux schémas ADEME (responsabilité d'`ademe-schemas`).
 *
 * Le corpus est local (hors Git) : il peut être vide.
 */
describe.each([
	// Ex. `2100E0876123B`
	{ type: "dpe", tag: "numero_dpe", format: /^\d{4}E\d{7}[A-Z]$/ },
	// Ex. `A24420206588G`
	{ type: "audit", tag: "numero_audit", format: /^A\d{3}[\dAB]\d{7}[A-Z]$/ },
] as const)("loadFixtures('$type')", async ({ type, tag, format }) => {
	const fixtures = await loadFixtures(type);

	it("se charge sans erreur, triée par identifiant unique", () => {
		const ids = fixtures.map((fixture) => fixture.id);
		expect(ids).toEqual([...new Set(ids)].sort());
	});

	it.each(fixtures.map((fixture) => [fixture.id, fixture] as const))(
		`%s : identifiant au format ${tag}, cohérent avec le contenu XML`,
		(id, fixture) => {
			expect(id).toMatch(format);
			// Le nom de fichier fait foi pour l'identifiant : il doit
			// correspondre au numéro déclaré dans le document.
			expect(fixture.xml).toContain(`<${tag}>${id}</${tag}>`);
		},
	);
});
