import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { dpe } from "@open-dpe-logement/ademe-models";
import { diagnostic } from "@open-dpe-logement/models";
import { mapFromDPE } from "../dist/from-ademe/index.js";
import { MappingError, SupportError } from "../dist/from-ademe/errors.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPORT_FILE = join(root, "coverage-report.json");

// Taille max (JSON) du contexte d'une trace `invalid` : au-delà, tronqué.
const MAX_CONTEXT_LENGTH = 1000;

/**
 * @typedef {{ numero_dpe: string, version: string, context?: unknown }} Trace
 * @typedef {{ status: "success" | "unsupported" | "mappingError" | "invalid" | "unexpected", errors: Array<{ key: string, message: string, context?: unknown }> }} Outcome
 * @typedef {{ status: string, key: string, message: string, count: number, traces: Trace[] }} ReportEntry
 */

/**
 * Valeur à un chemin zod (`["enveloppe", "baies", 0, "position"]`).
 * @param {unknown} value
 * @param {PropertyKey[]} path
 * @returns {unknown}
 */
function getAt(value, path) {
	let current = value;
	for (const part of path) {
		if (current === null || typeof current !== "object") return undefined;
		current = /** @type {Record<PropertyKey, unknown>} */ (current)[part];
	}
	return current;
}

/**
 * @param {unknown} value
 * @returns {unknown}
 */
function bounded(value) {
	const json = JSON.stringify(value) ?? "undefined";
	if (json.length <= MAX_CONTEXT_LENGTH) return value;
	return `${json.slice(0, MAX_CONTEXT_LENGTH)}… (tronqué, ${json.length} caractères)`;
}

/**
 * Chemin zod normalisé pour le regroupement : les index de tableau deviennent
 * `*` (`enveloppe.baies.*.position`), une même erreur sur deux baies ne
 * produisant qu'une entrée.
 * @param {PropertyKey[]} path
 */
function normalizePath(path) {
	return (
		path
			.map((part) => (typeof part === "number" ? "*" : String(part)))
			.join(".") || "(racine)"
	);
}

/**
 * @param {dpe.DPELogementExistant} input
 * @returns {Outcome}
 */
function evaluate(input) {
	let output;
	try {
		output = mapFromDPE(input);
	} catch (error) {
		if (error instanceof SupportError)
			return { status: "unsupported", errors: [] };
		if (error instanceof MappingError) {
			return {
				status: "mappingError",
				errors: [{ key: error.key, message: error.message }],
			};
		}
		const message = error instanceof Error ? error.message : String(error);
		return {
			status: "unexpected",
			errors: [{ key: message.split("\n")[0] ?? message, message }],
		};
	}

	const result = diagnostic.Diagnostic.safeParse(output);
	if (result.success) return { status: "success", errors: [] };

	return {
		status: "invalid",
		// Une erreur par couple (chemin, message) distinct dans la fixture.
		errors: [
			...new Map(
				result.error.issues.map((issue) => {
					const key = `${normalizePath(issue.path)} : ${issue.message}`;
					const context = bounded(getAt(output, issue.path.slice(0, -1)));
					return [key, { key, message: issue.message, context }];
				}),
			).values(),
		],
	};
}

/** @returns {Record<string, number>} */
function loadThresholds() {
	return JSON.parse(readFileSync(THRESHOLDS_FILE, "utf-8"));
}

/** @type {Map<string, { total: number, unsupported: number, mappingError: number, invalid: number, unexpected: number, success: number }>} */
const stats = new Map();
/** @type {Map<string, ReportEntry>} */
const report = new Map();

for (const fixture of await loadFixtures("dpe")) {
	// Validité garantie par les tests d'`ademe-models`.
	const input = dpe.DPELogementExistant.parse(fixture);
	const version = input.administratif.enum_version_id;
	const outcome = evaluate(input);

	const stat = stats.get(version) ?? {
		total: 0,
		unsupported: 0,
		mappingError: 0,
		invalid: 0,
		unexpected: 0,
		success: 0,
	};
	stat.total++;
	stat[outcome.status]++;
	stats.set(version, stat);

	for (const error of outcome.errors) {
		const id = `${outcome.status}|${error.key}`;
		const entry = report.get(id) ?? {
			status: outcome.status,
			key: error.key,
			message: error.message,
			count: 0,
			traces: [],
		};
		entry.count++;
		entry.traces.push({
			numero_dpe: input.numero_dpe,
			version,
			...(error.context !== undefined && { context: error.context }),
		});
		report.set(id, entry);
	}
}

// --- Rapport par version ----------------------------------------------------

const versions = [...stats.keys()].sort((a, b) => Number(a) - Number(b));
/** @type {Record<string, number>} */
const rates = {};

console.log(
	"\nTaux de transformation (succès = diagnostic produit ET valide)\n",
);
console.table(
	Object.fromEntries(
		versions.map((version) => {
			const s = /** @type {NonNullable<ReturnType<typeof stats.get>>} */ (
				stats.get(version)
			);
			const supported = s.total - s.unsupported;
			const rate = supported === 0 ? null : (s.success / supported) * 100;
			if (rate !== null) rates[version] = rate;
			return [
				`v${version}`,
				{
					total: s.total,
					"non supporté": s.unsupported,
					mappingError: s.mappingError,
					invalide: s.invalid,
					inattendu: s.unexpected,
					succès: s.success,
					"taux %": rate === null ? "-" : Number(rate.toFixed(1)),
				},
			];
		}),
	),
);

// --- Erreurs les plus fréquentes --------------------------------------------

const entries = [...report.values()].sort((a, b) => b.count - a.count);
writeFileSync(REPORT_FILE, JSON.stringify(entries, null, 2) + "\n", "utf-8");

console.log(
	`\n${entries.length} erreur(s) distincte(s) — 15 plus fréquentes (nb de fixtures) :\n`,
);
for (const entry of entries.slice(0, 15)) {
	console.log(
		`  ${String(entry.count).padStart(4)}  [${entry.status}] ${entry.key}`,
	);
}
console.log(`\nDétail complet : ${REPORT_FILE}`);
