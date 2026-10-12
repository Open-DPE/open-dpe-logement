import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const datadir = join(
	dirname(fileURLToPath(import.meta.url)),
	"..",
	"data",
	"json",
);

export async function loadFixtures(type: "dpe" | "audit"): Promise<unknown[]> {
	const dir = join(datadir, type);

	let files: string[];

	try {
		files = await readdir(dir);
	} catch (cause) {
		throw new Error(
			`Fixtures ${type} introuvables (${dir}). Générer avec : npm run build --workspace=@open-dpe-logement/ademe-fixtures`,
			{ cause },
		);
	}

	return Promise.all(
		files
			.filter((file) => file.endsWith(".json"))
			.sort()
			.map(
				async (file) =>
					JSON.parse(await readFile(join(dir, file), "utf-8")) as unknown,
			),
	);
}
