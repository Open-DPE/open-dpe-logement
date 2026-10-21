import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { diagnostic } from "@open-dpe-logement/schemas";

const datadir = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

export async function loadFixtures(): Promise<Array<diagnostic.Diagnostic>> {
	const filename = join(datadir, "fixtures.json");

	// Seule l'absence du fichier est interceptée : un JSON corrompu remonte
	// tel quel (SyntaxError) pour ne pas être confondu avec un oubli de génération.
	let file: string;
	try {
		file = await readFile(filename, "utf-8");
	} catch (cause) {
		throw new Error(
			`Fixtures introuvables (${filename}). Générer avec : npm run build --workspace=@open-dpe-logement/fixtures`,
			{ cause },
		);
	}
	return JSON.parse(file);
}
