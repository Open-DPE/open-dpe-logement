import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Les fonctions de `api/` sont exécutées par Vercel en ESM natif (Node), sans
 * bundler : un import relatif sans extension (`./_rejets`) y lève
 * ERR_MODULE_NOT_FOUND au chargement, soit une 500 à chaque appel. Vite et
 * Vitest résolvant ces imports, seul ce contrôle statique détecte le défaut.
 */
const API = join(import.meta.dirname, "..", "api");

const importsRelatifs = (source: string) =>
	[...source.matchAll(/(?:from|import)\s*\(?\s*["'](\.{1,2}\/[^"']+)["']/g)].map(([, chemin]) => chemin);

describe("imports des fonctions Vercel", () => {
	const fichiers = readdirSync(API).filter((fichier) => fichier.endsWith(".ts"));

	it.each(fichiers)("%s : imports relatifs avec l'extension .js", (fichier) => {
		const source = readFileSync(join(API, fichier), "utf8");
		const sansExtension = importsRelatifs(source).filter((chemin) => !chemin.endsWith(".js"));
		expect(sansExtension).toEqual([]);
	});
});
