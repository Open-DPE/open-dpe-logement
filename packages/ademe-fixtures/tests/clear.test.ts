import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { clearFixtures, listFixtures } from "../scripts/fixtures.mjs";

/**
 * Exécuté sur un dossier temporaire exclusivement : ne jamais importer
 * `scripts/clear.mjs`, qui supprime le corpus réel dès son chargement.
 */
let datadir: string;

beforeEach(async () => {
	datadir = await mkdtemp(join(tmpdir(), "ademe-fixtures-"));
	await mkdir(join(datadir, "dpe"));
	await mkdir(join(datadir, "audit"));
});

afterEach(async () => {
	await rm(datadir, { recursive: true, force: true });
});

const add = (...path: string[]) => writeFile(join(datadir, ...path), "");

describe("clearFixtures", () => {
	it("supprime les fixtures DPE et Audit", async () => {
		await add("dpe", "2100E0876123B.xml");
		await add("audit", "A25770224653L.xml");

		await clearFixtures(datadir);

		expect(await readdir(join(datadir, "dpe"))).toEqual([]);
		expect(await readdir(join(datadir, "audit"))).toEqual([]);
	});

	it("retourne le nombre de fixtures supprimées par type", async () => {
		await add("dpe", "2100E0876123B.xml");
		await add("dpe", "2100E0880407V.xml");
		await add("audit", "A25770224653L.xml");

		expect(await clearFixtures(datadir)).toEqual({ dpe: 2, audit: 1 });
	});

	// Même règle que `loadFixtures` : extension insensible à la casse.
	it("supprime les fixtures à l'extension en majuscules", async () => {
		await add("dpe", "2100E0876123B.XML");

		await clearFixtures(datadir);

		expect(await readdir(join(datadir, "dpe"))).toEqual([]);
	});

	it("conserve les fichiers qui ne sont pas des fixtures", async () => {
		await add("dpe", ".gitkeep");
		await add("dpe", "notes.md");
		await add("autre.xml");

		await clearFixtures(datadir);

		expect((await readdir(join(datadir, "dpe"))).sort()).toEqual([
			".gitkeep",
			"notes.md",
		]);
		expect(await readdir(datadir)).toContain("autre.xml");
	});

	it("conserve un sous-dossier, même nommé comme une fixture", async () => {
		await mkdir(join(datadir, "dpe", "archive.xml"));

		expect(await clearFixtures(datadir)).toEqual({ dpe: 0, audit: 0 });
		expect(await readdir(join(datadir, "dpe"))).toEqual(["archive.xml"]);
	});

	it("ignore un dossier absent", async () => {
		await rm(join(datadir, "dpe"), { recursive: true });
		await add("audit", "A25770224653L.xml");

		expect(await clearFixtures(datadir)).toEqual({ dpe: 0, audit: 1 });
	});
});

describe("listFixtures", () => {
	it("liste les numéros des fixtures d'un type", async () => {
		await add("dpe", "2100E0876123B.xml");
		await add("dpe", "2100E0880407V.XML");
		await add("dpe", ".gitkeep");
		await add("audit", "A25770224653L.xml");

		expect(await listFixtures(datadir, "dpe")).toEqual(
			new Set(["2100E0876123B", "2100E0880407V"]),
		);
	});

	it("retourne un ensemble vide si le dossier est absent", async () => {
		await rm(join(datadir, "dpe"), { recursive: true });
		expect(await listFixtures(datadir, "dpe")).toEqual(new Set());
	});
});
