import { readFile, readdir } from "node:fs/promises";
import { dirname, join, parse } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

export type Fixture = { id: string; xml: string };

export async function loadFixtures(type: "dpe" | "audit"): Promise<Fixture[]> {
	const datadir = join(root, type);
	const files = (await readdir(datadir))
		.filter((file) => file.toLowerCase().endsWith(".xml"))
		.sort();

	return await Promise.all(
		files.map(async (file) => ({
			id: parse(file).name,
			xml: await readFile(join(datadir, file), "utf-8"),
		})),
	);
}
