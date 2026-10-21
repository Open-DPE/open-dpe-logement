import { describe, expect, it } from "vitest";
import { diagnostic } from "@open-dpe-logement/schemas";
import { loadFixtures } from "../src/index.js";

/**
 * Nombre minimal de fixtures attendu : corpus DPE v2.2 à v2.6 transformé par
 * `import` (1 023 à date). Une baisse sous ce seuil signale une régression
 * de la couverture d'`import`.
 */
const MIN_FIXTURES = 1000;

const fixtures = await loadFixtures();

describe("fixtures", () => {
	it(`expose au moins ${MIN_FIXTURES} fixtures`, () => {
		expect(fixtures.length).toBeGreaterThanOrEqual(MIN_FIXTURES);
	});

	it("chaque fixture est un diagnostic valide", () => {
		const invalides = fixtures
			.map((fixture) => ({
				id: fixture.id,
				result: diagnostic.Diagnostic.safeParse(fixture),
			}))
			.filter(({ result }) => !result.success)
			.map(({ id, result }) => `${id} : ${result.error?.message}`);

		expect(invalides).toEqual([]);
	});
});
