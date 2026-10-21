import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadFixtures as loadAdemeFixtures } from "@open-dpe-logement/ademe-fixtures";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import { parse } from "@open-dpe-logement/ademe-models";
import { transform } from "@open-dpe-logement/import";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * XML brut ADEME → données validées par `ademe-models`, `null` en cas d'échec
 * (XML mal formé ou non conforme : la fixture est écartée).
 *
 * @param {"dpe" | "audit"} type
 * @param {{ id: string, xml: string }} fixture
 */
function load(type, fixture) {
	const xml = parseXML(fixture.xml);
	if (!xml.success) return null;
	const result = parse(type, xml.data);
	return result.success ? result.data : null;
}

const dpe = (await loadAdemeFixtures("dpe"))
	.map((fixture) => load("dpe", fixture))
	.filter((data) => data !== null)
	.map((data) => transform({ type: "dpe", data }));

const audit = (await loadAdemeFixtures("audit"))
	.map((fixture) => load("audit", fixture))
	.filter((data) => data !== null)
	.map((data) => transform({ type: "audit", data, scenario: "0" }));

const fixtures = [...dpe, ...audit]
	.filter((fixture) => fixture.success)
	.map((fixture) => fixture.data);

mkdirSync(join(root, "data"), { recursive: true });
writeFileSync(join(root, "data", "fixtures.json"), JSON.stringify(fixtures));

console.log(`Fixtures générées : ${fixtures.length}`);
