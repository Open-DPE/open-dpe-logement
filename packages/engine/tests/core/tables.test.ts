import { describe, expect, it } from "vitest";
import { loadTables } from "../../src/core/tables.js";
import { MANIFEST } from "../../src/tables/manifest.js";

describe("loadTables", () => {
	it("charge chaque table du manifeste depuis data/", async () => {
		const tables = await loadTables();
		for (const id of Object.keys(MANIFEST)) {
			const table = (tables as Record<string, unknown>)[id];
			expect(Array.isArray(table), id).toBe(true);
			expect((table as unknown[]).length, id).toBeGreaterThan(0);
		}
	});

	it("accepte un chargeur injecté", async () => {
		const paths: string[] = [];
		await loadTables(async (path) => {
			paths.push(path);
			return [];
		});
		expect(paths.sort()).toEqual(Object.values(MANIFEST).sort());
	});
});
