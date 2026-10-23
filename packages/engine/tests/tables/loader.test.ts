import { describe, expect, it, vi } from "vitest";
import * as z from "zod";
import { createLoader, load } from "../../src/tables/loader.js";
import { REGISTRY } from "../../src/tables/schemas.js";
import { TableInvalideError } from "../../src/errors.js";

const schemas = { t: z.array(z.strictObject({ a: z.string() })) };

describe("load", () => {
	it("charge et valide chaque table du registre", async () => {
		const tables = await load();
		expect(Object.keys(tables).sort()).toEqual(Object.keys(REGISTRY).sort());
		for (const [id, table] of Object.entries(tables)) {
			expect(table.length, id).toBeGreaterThan(0);
			expect(Object.isFrozen(table), id).toBe(true);
		}
	});

	it("retourne la même instance à chaque appel", async () => {
		expect(await load()).toBe(await load());
	});
});

describe("createLoader", () => {
	it("ne charge qu'une fois, y compris pour des appels concurrents", async () => {
		const source = vi.fn(async () => ({ default: [{ a: "x" }] }));
		const loader = createLoader({ t: source }, schemas);
		const [first, second] = await Promise.all([loader(), loader()]);
		expect(first).toBe(second);
		await loader();
		expect(source).toHaveBeenCalledTimes(1);
	});

	it("relance le chargement après un échec", async () => {
		const source = vi
			.fn<() => Promise<unknown>>()
			.mockRejectedValueOnce(new Error("réseau"))
			.mockResolvedValue({ default: [{ a: "x" }] });
		const loader = createLoader({ t: source }, schemas);
		await expect(loader()).rejects.toThrow("réseau");
		await expect(loader()).resolves.toEqual({ t: [{ a: "x" }] });
		expect(source).toHaveBeenCalledTimes(2);
	});

	it("rejette une table non conforme à son schéma", async () => {
		const loader = createLoader(
			{ t: async () => ({ default: [{ a: "x", b: "y" }] }) },
			schemas,
		);
		await expect(loader()).rejects.toThrow(TableInvalideError);
	});
});
