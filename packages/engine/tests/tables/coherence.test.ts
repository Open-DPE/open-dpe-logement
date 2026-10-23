import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { load } from "js-yaml";
import { REGISTRY, SCHEMAS, type TableId } from "../../src/tables/schemas.js";

/**
 * Cohérence entre la doctrine (`docs/tables` : CSV + `.schema.yaml`
 * documentant chaque colonne) et les schémas du module `tables`.
 */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const DOCS = join(ROOT, "docs/tables");
const DATA = join(ROOT, "src/tables/data");

function csvFiles(dir: string): string[] {
	return readdirSync(dir).flatMap((entry) => {
		const path = join(dir, entry);
		if (statSync(path).isDirectory()) return csvFiles(path);
		return entry.endsWith(".csv") ? [path] : [];
	});
}

const DOCTRINE = csvFiles(DOCS).map((csv) => {
	const yaml = load(
		readFileSync(csv.replace(/\.csv$/, ".schema.yaml"), "utf-8"),
	) as {
		id: string;
		fields: Array<{ name: string }>;
	};
	const header =
		readFileSync(csv, "utf-8").replace(/^﻿/, "").split(/\r?\n/)[0] ?? "";
	return {
		id: yaml.id,
		fichier: csv.slice(DOCS.length + 1),
		colonnes: header.split(";").map((column) => column.trim()),
		champs: yaml.fields.map((field) => field.name),
	};
});

describe("docs/tables ↔ module tables", () => {
	it("chaque table documentée est déclarée, et réciproquement", () => {
		expect(DOCTRINE.map((table) => table.id).sort()).toEqual(
			Object.keys(REGISTRY).sort(),
		);
	});

	describe.each(DOCTRINE)("$fichier", ({ id, fichier, colonnes, champs }) => {
		it("colonnes du CSV = colonnes du schéma (plages regroupées)", () => {
			// `pdim/gt` et `pdim/lte` forment la colonne `pdim` (plage).
			const attendues = [
				...new Set(
					colonnes.map((column) => column.replace(/\/(eq|gte|gt|lte|lt)$/, "")),
				),
			];
			expect(Object.keys(SCHEMAS[id as TableId].element.shape)).toEqual(
				attendues,
			);
		});

		it("le JSON généré est conforme au schéma", () => {
			const json = join(DATA, fichier.replace(/\.csv$/, ".json"));
			const data: unknown = JSON.parse(readFileSync(json, "utf-8"));
			const result = SCHEMAS[id as TableId].safeParse(data);
			expect(result.error?.issues.slice(0, 3)).toBeUndefined();
		});

		it("chaque colonne est documentée dans le .schema.yaml", () => {
			expect([...champs].sort()).toEqual([...colonnes].sort());
		});
	});
});
