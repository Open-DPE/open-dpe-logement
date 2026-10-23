// @ts-check
/**
 * Normalise les tables de valeurs forfaitaires `docs/tables/**.csv` en JSON
 * `src/tables/data/**.json` (même arborescence), importés par
 * `src/tables/schemas/*.ts`. Les JSON générés ne sont pas versionnés.
 *
 * Toute la normalisation propre au format CSV est faite ici, d'après le
 * `.schema.yaml` qui documente chaque colonne :
 * - cellule vide → `null` ;
 * - `boolean` : "0" / "1" → `false` / `true` ;
 * - `integer` / `number` : "1,23" → 1.23 ;
 * - `format: enums` : "foo|bar" → ["foo", "bar"], "foo" reste "foo" ;
 * - plages : colonnes `foo/gte`, `foo/lt`… → `{ foo: { gte, lt } }`.
 *
 * Les schémas du module `tables` ne font que valider ce JSON typé.
 */
import {
	existsSync,
	mkdirSync,
	readFileSync,
	readdirSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "js-yaml";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = join(ROOT, "docs", "tables");
const TARGET = join(ROOT, "src", "tables", "data");

const RANGE = /^(.+)\/(eq|gte|gt|lte|lt)$/;

/**
 * @typedef {{ name: string, type?: string, format?: string }} Field
 * @typedef {string | number | boolean | null | string[]} Cell
 */

/**
 * @param {string} dir
 * @returns {string[]}
 */
function findCsvFiles(dir) {
	/** @type {string[]} */
	const files = [];
	for (const entry of readdirSync(dir)) {
		const path = join(dir, entry);
		if (statSync(path).isDirectory()) files.push(...findCsvFiles(path));
		else if (entry.endsWith(".csv")) files.push(path);
	}
	return files.sort();
}

/**
 * Normalisation des booléens : "false" → `false`, "true" → `true`.
 * @param {string} value
 * @param {string} where
 * @returns {boolean}
 */
function toBoolean(value, where) {
	if (value === "false") return false;
	if (value === "true") return true;
	throw new Error(`${where} : booléen attendu (false/true), reçu "${value}"`);
}

/**
 * Normalisation des nombres : "1,23" → 1.23.
 * @param {string} value
 * @param {string} where
 * @returns {number}
 */
function toNumber(value, where) {
	const number = Number(value.replace(",", "."));
	if (Number.isNaN(number)) {
		throw new Error(`${where} : nombre attendu, reçu "${value}"`);
	}
	return number;
}

/**
 * Normalisation des énumérations : "foo|bar" → ["foo", "bar"] ; une valeur
 * unique reste une chaîne.
 * @param {string} value
 * @returns {string | string[]}
 */
function toEnums(value) {
	if (!value.includes("|")) return value;
	return value.split("|").map((item) => item.trim());
}

/**
 * Normalise une cellule selon le type documenté de sa colonne. Cellule vide
 * → `null` (joker pour un critère, absence pour une valeur).
 * @param {string} raw
 * @param {Field | undefined} field
 * @param {string} where
 * @returns {Cell}
 */
function normalize(raw, field, where) {
	if (raw === "") return null;
	switch (field?.type) {
		case "boolean":
			return toBoolean(raw, where);
		case "integer":
		case "number":
			return toNumber(raw, where);
		default:
			return field?.format === "enums" ? toEnums(raw) : raw;
	}
}

/**
 * Normalisation des plages : les colonnes `foo/gte` et `foo/lt` d'une ligne
 * sont regroupées en `{ foo: { gte: 0, lt: 10 } }`.
 * @param {Record<string, Cell>} row
 * @returns {Record<string, Cell | Record<string, Cell>>}
 */
function toRange(row) {
	/** @type {Record<string, Cell | Record<string, Cell>>} */
	const result = {};
	for (const [column, value] of Object.entries(row)) {
		const match = RANGE.exec(column);
		if (!match) {
			result[column] = value;
			continue;
		}
		const [, base = "", op = ""] = match;
		const range = /** @type {Record<string, Cell>} */ (result[base] ??= {});
		range[op] = value;
	}
	return result;
}

/**
 * @param {string} csv
 * @returns {Map<string, Field>}
 */
function readFields(csv) {
	const path = csv.replace(/\.csv$/, ".schema.yaml");
	if (!existsSync(path)) throw new Error(`${path} : schéma absent`);
	const schema = /** @type {{ fields?: Field[] }} */ (
		load(readFileSync(path, "utf-8"))
	);
	return new Map((schema.fields ?? []).map((field) => [field.name, field]));
}

/**
 * @param {string} csv
 * @param {string} name
 */
function convert(csv, name) {
	const lines = readFileSync(csv, "utf-8")
		.replace(/^﻿/, "")
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter((line) => line.length > 0);

	const [header, ...body] = lines;
	if (!header) throw new Error(`${name} : fichier vide`);
	const columns = header.split(";").map((column) => column.trim());
	const fields = readFields(csv);

	for (const column of columns) {
		if (!fields.has(column)) {
			throw new Error(`${name} : colonne "${column}" non documentée`);
		}
		const base = RANGE.exec(column)?.[1];
		if (base && columns.includes(base)) {
			throw new Error(`${name} : "${base}" est à la fois colonne et plage`);
		}
	}

	const cells = body.map((line, index) => {
		const values = line.split(";").map((value) => value.trim());
		if (values.length !== columns.length) {
			throw new Error(
				`${name}:${index + 2} : ${values.length} cellules pour ${columns.length} colonnes`,
			);
		}
		return values;
	});

	return cells.map((values, index) =>
		toRange(
			Object.fromEntries(
				columns.map((column, i) => [
					column,
					normalize(
						values[i] ?? "",
						fields.get(column),
						`${name}:${index + 2} (${column})`,
					),
				]),
			),
		),
	);
}

for (const csv of findCsvFiles(SOURCE)) {
	const relative = csv.slice(SOURCE.length + 1);
	const target = join(TARGET, relative.replace(/\.csv$/, ".json"));
	const rows = convert(csv, relative.replaceAll("\\", "/"));

	mkdirSync(dirname(target), { recursive: true });
	writeFileSync(target, JSON.stringify(rows), "utf-8");
	console.log(`✓ ${relative.replaceAll("\\", "/")} (${rows.length} lignes)`);
}
