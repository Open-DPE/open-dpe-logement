import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readFixtures } from "../src/read-fixtures.js";

let directory: string;

beforeEach(async () => {
	directory = await mkdtemp(join(tmpdir(), "ademe-fixtures-"));
});

afterEach(async () => {
	await rm(directory, { recursive: true });
});

const add = (name: string, content = "<dpe/>") =>
	writeFile(join(directory, name), content);

describe("readFixtures", () => {
	it("retourne les XML bruts, triés par identifiant", async () => {
		await add("B.xml", "<b/>");
		await add("A.xml", "<a>é</a>");

		expect(await readFixtures(directory)).toEqual([
			{ id: "A", xml: "<a>é</a>" },
			{ id: "B", xml: "<b/>" },
		]);
	});

	it("ignore les autres fichiers, quelle que soit la casse de l'extension", async () => {
		await add("A.XML");
		await add(".gitkeep", "");
		await add("B.xml.part");

		const fixtures = await readFixtures(directory);
		expect(fixtures.map(({ id }) => id)).toEqual(["A"]);
	});

	it("retourne une liste vide pour un corpus vide", async () => {
		expect(await readFixtures(directory)).toEqual([]);
	});

	// Un dossier absent est une erreur d'installation, pas un corpus vide.
	it("lève une erreur si le dossier est absent", async () => {
		await expect(readFixtures(join(directory, "absent"))).rejects.toThrow(
			"ENOENT",
		);
	});

	// Windows limite un processus à 8 192 fichiers ouverts (EMFILE au-delà).
	it("limite le nombre de fichiers ouverts simultanément", async () => {
		const names = Array.from(
			{ length: 1_000 },
			(_, index) => `${String(index).padStart(4, "0")}.xml`,
		);
		await Promise.all(names.map((name) => add(name)));
		let open = 0;
		let max = 0;

		const fixtures = await readFixtures(directory, async (file) => {
			max = Math.max(max, ++open);
			try {
				return await readFile(file, "utf-8");
			} finally {
				open--;
			}
		});

		expect(fixtures.map(({ id }) => `${id}.xml`)).toEqual(names);
		expect(max).toBeLessThanOrEqual(100);
	});
});
