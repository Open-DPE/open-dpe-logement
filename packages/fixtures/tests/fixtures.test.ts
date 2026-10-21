import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { loadFixtures } from "../src/index.js";

const fixturesFile = join(
	dirname(fileURLToPath(import.meta.url)),
	"..",
	"data",
	"fixtures.json",
);

function countSources(): number {
	if (!existsSync(fixturesFile)) return 0;
	const content = JSON.parse(readFileSync(fixturesFile, "utf-8"));
	return content.length;
}

describe("fixtures", () => {
	const count = countSources();
	it(
		"expose autant de fixtures que dans le fichier source - " + count,
		async () => {
			const fixtures = await loadFixtures();
			expect(fixtures).toHaveLength(count);
		},
	);
});
