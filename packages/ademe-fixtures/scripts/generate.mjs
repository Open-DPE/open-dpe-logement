// @ts-check
/**
 * Génère data/json/<type>/<nom>.json à partir de data/xml/<type>/<nom>.xml
 * (miroir JSON des XML sources).
 *
 * Chaque XML source est normalisé en objet JS par `@open-dpe-logement/ademe-parser`
 * puis sérialisé tel quel en JSON : aucune validation de schéma ici. Les XML
 * sources DOIVENT être compatibles avec les schémas couverts par
 * `@open-dpe-logement/ademe-models`, qui le vérifie dans ses propres tests.
 *
 * data/json/ est un artefact de build (gitignoré) : le dossier de sortie est vidé
 * avant chaque génération pour ne jamais exposer de fixture orpheline (XML
 * source supprimé ou renommé).
 *
 * Usage : node scripts/generate.mjs
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "@open-dpe-logement/ademe-parser";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const xmlDir = join(root, "data", "xml");
const jsonDir = join(root, "data", "json");

/**
 * @param {"dpe" | "audit"} type
 */
function generate(type) {
	const sourceDir = join(xmlDir, type);
	const outputDir = join(jsonDir, type);

	rmSync(outputDir, { recursive: true, force: true });
	// Toujours créé, même vide : le loader distingue ainsi "aucune fixture"
	// (dossier vide) de "génération jamais lancée" (dossier absent).
	mkdirSync(outputDir, { recursive: true });

	const files = existsSync(sourceDir)
		? readdirSync(sourceDir).filter((file) => file.toLowerCase().endsWith(".xml"))
		: [];

	for (const file of files) {
		const xml = readFileSync(join(sourceDir, file), "utf-8");
		const json = JSON.stringify(parse(xml));
		writeFileSync(join(outputDir, file.replace(/\.xml$/i, ".json")), json, "utf-8");
	}

	console.log(`[${type}] ${files.length} fixture(s) générée(s) dans ${outputDir}`);
}

generate("dpe");
generate("audit");
