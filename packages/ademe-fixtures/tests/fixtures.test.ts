import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { loadFixtures } from "../src/index.js";

/**
 * Seul contrat de ce package : exposer une fixture par XML source. Le contenu
 * des fixtures (structure, validité) relève d'`@open-dpe-logement/ademe-models`.
 */

const xmlDir = join(
	dirname(fileURLToPath(import.meta.url)),
	"..",
	"data",
	"xml",
);

function countSources(type: "dpe" | "audit"): number {
	const dir = join(xmlDir, type);
	if (!existsSync(dir)) return 0;
	return readdirSync(dir).filter((file) => file.toLowerCase().endsWith(".xml"))
		.length;
}

describe("ademe-fixtures", () => {
	it("expose autant de fixtures DPE que de XML sources", async () => {
		const fixtures = await loadFixtures("dpe");
		expect(fixtures.length).toBeGreaterThan(0);
		expect(fixtures).toHaveLength(countSources("dpe"));
	});

	it("expose autant de fixtures Audit que de XML sources", async () => {
		const fixtures = await loadFixtures("audit");
		expect(fixtures).toHaveLength(countSources("audit"));
	});
});
