import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import { parse } from "@open-dpe-logement/ademe-models";
import { transform } from "../dist/index.js";
import { MappingError, ImportError } from "../dist/errors.js";
import { mapDiagnostic } from "../dist/diagnostic/diagnostic.js";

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
 * @param {import("@open-dpe-logement/ademe-models").dpe.DPELogementExistant} input
 * @returns {Outcome}
 */
function evaluate(input) {
	let result;
	try {
		result = transform({ type: "dpe", data: input });
	} catch (error) {
		return unexpected(error);
	}

	if (result.success) return { status: "success", errors: [] };
	const { error } = result;

	if (error instanceof MappingError) {
		return {
			status: "mappingError",
			errors: [
				{
					key: `${normalizePath(error.path)} : ${error.message}`,
					message: error.message,
				},
			],
		};
	}
	if (error instanceof ImportError) {
		switch (error.code) {
			case "UNSUPPORTED_VERSION":
				return { status: "unsupported", errors: [] };
			// Diagnostic produit invalide (bug du mapper) : `ValidationError` en cause.
			case "INVALID_DIAGNOSTIC":
				return invalid(input, error.cause);
		}
	}
	return unexpected(error);
}

/**
 * @param {unknown} error
 * @returns {Outcome}
 */
function unexpected(error) {
	const message = error instanceof Error ? error.message : String(error);
	return {
		status: "unexpected",
		errors: [{ key: message.split("\n")[0] ?? message, message }],
	};
}

/**
 * Diagnostic invalide : regroupe les erreurs zod et y joint leur contexte,
 * lu sur le diagnostic brut (mapping rejoué sans validation, `transform` ne
 * le retournant pas en cas d'échec).
 *
 * @param {import("@open-dpe-logement/ademe-models").dpe.DPELogementExistant} input
 * @param {import("@open-dpe-logement/models").ValidationError} error
 * @returns {Outcome}
 */
function invalid(input, error) {
	const output = mapDiagnostic({ type: "dpe", ...input });

	return {
		status: "invalid",
		// Une erreur par couple (chemin, message) distinct dans la fixture.
		errors: [
			...new Map(
				/** @type {import("zod").ZodError} */ (error.cause).issues.map((issue) => {
					const key = `${normalizePath(issue.path)} : ${issue.message}`;
					// Contexte = l'objet portant l'erreur : l'élément lui-même si le
					// chemin se termine par un index (issue posée sur `systemes.0`),
					// son parent sinon (issue posée sur une propriété).
					const target =
						typeof issue.path.at(-1) === "number"
							? issue.path
							: issue.path.slice(0, -1);
					const context = bounded(getAt(output, target));
					return [key, { key, message: issue.message, context }];
				}),
			).values(),
		],
	};
}

/** @type {Map<string, { total: number, unsupported: number, mappingError: number, invalid: number, unexpected: number, success: number }>} */
const stats = new Map();
/** @type {Map<string, ReportEntry>} */
const report = new Map();

/**
 * Fixture XML → DPE validé par `ademe-models`. Un échec interrompt le script :
 * le corpus est garanti valide par les tests d'`ademe-models`.
 *
 * @param {{ id: string, xml: string }} fixture
 */
function load(fixture) {
	const parsed = parseXML(fixture.xml);
	if (!parsed.success)
		throw new Error(`${fixture.id} : ${parsed.error.message}`);
	const result = parse("dpe", parsed.data);
	if (!result.success)
		throw new Error(`${fixture.id} : ${result.error.message}`);
	return result.data;
}

const fixtures = (await loadFixtures("dpe")).map(load);

for (const input of fixtures) {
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
