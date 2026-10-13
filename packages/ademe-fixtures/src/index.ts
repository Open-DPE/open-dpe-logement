import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const datadir = join(
	dirname(fileURLToPath(import.meta.url)),
	"..",
	"data",
	"json",
);

export async function loadFixtures(type: "dpe" | "audit"): Promise<unknown[]> {
	const filename = join(datadir, `${type}.json`);

	let data: unknown[] = [];

	try {
		const file = await readFile(filename, "utf-8");
		data = JSON.parse(file);
	} catch (cause) {
		throw new Error(
			`Fixtures ${type} introuvables (${filename}). Générer avec : npm run build --workspace=@open-dpe-logement/ademe-fixtures`,
			{ cause },
		);
	}
	return data;
}
