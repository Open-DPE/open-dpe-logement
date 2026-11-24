import { readFile, readdir } from "node:fs/promises";
import { join, parse } from "node:path";

export type Fixture = { id: string; xml: string };

/**
 * Nombre de fichiers lus simultanément. Le nombre de fichiers ouverts par
 * processus est limité par le système (8 192 sous Windows).
 */
const BATCH_SIZE = 100;

/**
 * Lit les fixtures XML d'un dossier, triées par identifiant.
 */
export async function readFixtures(
	directory: string,
	read: (file: string) => Promise<string> = (file) => readFile(file, "utf-8"),
): Promise<Fixture[]> {
	const files = (await readdir(directory))
		.filter((file) => file.toLowerCase().endsWith(".xml"))
		.sort();

	const fixtures: Fixture[] = [];
	for (let start = 0; start < files.length; start += BATCH_SIZE) {
		const batch = files.slice(start, start + BATCH_SIZE).map(async (file) => ({
			id: parse(file).name,
			xml: await read(join(directory, file)),
		}));
		fixtures.push(...(await Promise.all(batch)));
	}
	return fixtures;
}
