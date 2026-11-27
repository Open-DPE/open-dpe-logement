import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import * as ademe from "@open-dpe-logement/ademe-schemas";
import { ValidationError, parseDiagnostic } from "@open-dpe-logement/schemas";
import { createContext, mapDiagnostic } from "../dist/index.js";

/**
 * Rapport de couverture du mapper sur le corpus réel, regroupé par type de
 * diagnostic (`dpe`, `audit`) puis par version ADEME, pour rapprocher chaque
 * erreur des versions qui la produisent.
 *
 * Un Audit compte une évaluation par logement (couple scénario / étape).
 */

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPORT_FILE = join(root, "coverage-report.json");

// Taille max (JSON) du contexte d'une trace `invalid` : au-delà, tronqué.
const MAX_CONTEXT_LENGTH = 1000;
// Nombre d'erreurs affichées en console par type et version.
const TOP_ERRORS = 10;

/**
 * @typedef {"dpe" | "audit"} Type
 * @typedef {{ numero: string, scenario?: string, etape?: string, context?: unknown }} Trace
 * @typedef {{ status: "success" | "invalid" | "unexpected", errors: Array<{ key: string, message: string, context?: unknown }> }} Outcome
 * @typedef {{ status: string, key: string, message: string, count: number, traces: Trace[] }} ReportEntry
 * @typedef {{ total: number, success: number, invalid: number, unexpected: number, rate: number, errors: Map<string, ReportEntry> }} VersionReport
 * @typedef {{ type: Type, numero: string, version: string, scenario?: string, etape?: string, input: Parameters<typeof createContext>[0] }} Evaluation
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
 * @param {Evaluation["input"]} input
 * @returns {Outcome}
 */
function evaluate(input) {
	let data;
	try {
		data = mapDiagnostic(createContext(input));
		parseDiagnostic(data);
		return { status: "success", errors: [] };
	} catch (error) {
		// Diagnostic invalide : donnée source incompatible ou bug du mapper.
		return error instanceof ValidationError
			? invalid(error, data)
			: unexpected(error);
	}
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
 * Diagnostic invalide : regroupe les issues de validation et y joint leur
 * contexte, lu sur le diagnostic mappé.
 *
 * @param {ValidationError} error
 * @param {unknown} output
 * @returns {Outcome}
 */
function invalid(error, output) {
	return {
		status: "invalid",
		// Une erreur par couple (chemin, message) distinct dans le diagnostic.
		errors: [
			...new Map(
				error.issues.map((issue) => {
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

/**
 * Un échec de validation ADEME interrompt le script : le corpus est garanti
 * valide par les tests d'`ademe-schemas`.
 *
 * @returns {Promise<Evaluation[]>}
 */
async function evaluations() {
	/** @type {Evaluation[]} */
	const items = [];

	for (const fixture of await loadFixtures("dpe")) {
		const data = ademe.dpe.parseDPE(parseXML(fixture.xml));
		items.push({
			type: "dpe",
			numero: data.numero_dpe,
			version: data.enum_version_id,
			input: { ...data, type: "dpe" },
		});
	}

	for (const fixture of await loadFixtures("audit")) {
		const data = ademe.audit.parseAudit(parseXML(fixture.xml));
		for (const logement of data.logement_collection) {
			const scenario = logement.caracteristique_generale.enum_scenario_id;
			const etape = logement.caracteristique_generale.enum_etape_id;
			items.push({
				type: "audit",
				numero: data.numero_audit,
				version: data.enum_version_audit_id,
				scenario,
				etape,
				input: { ...data, type: "audit", logement },
			});
		}
	}

	return items;
}

// --- Évaluation -------------------------------------------------------------

/** @type {Record<Type, Map<string, VersionReport>>} */
const reports = { dpe: new Map(), audit: new Map() };

for (const item of await evaluations()) {
	const outcome = evaluate(item.input);
	const versions = reports[item.type];

	const report = versions.get(item.version) ?? {
		total: 0,
		success: 0,
		invalid: 0,
		unexpected: 0,
		rate: 0,
		errors: new Map(),
	};
	report.total++;
	report[outcome.status]++;
	versions.set(item.version, report);

	for (const error of outcome.errors) {
		const id = `${outcome.status}|${error.key}`;
		const entry = report.errors.get(id) ?? {
			status: outcome.status,
			key: error.key,
			message: error.message,
			count: 0,
			traces: [],
		};
		entry.count++;
		entry.traces.push({
			numero: item.numero,
			...(item.scenario !== undefined && { scenario: item.scenario }),
			...(item.etape !== undefined && { etape: item.etape }),
			...(error.context !== undefined && { context: error.context }),
		});
		report.errors.set(id, entry);
	}
}

/**
 * @param {Map<string, VersionReport>} versions
 * @returns {[string, VersionReport][]}
 */
const sortedVersions = (versions) =>
	[...versions.entries()].sort(([a], [b]) => Number(a) - Number(b));

/** @param {VersionReport} report */
const sortedErrors = (report) =>
	[...report.errors.values()].sort((a, b) => b.count - a.count);

// --- Rapport JSON : type → version → statistiques et erreurs ---------------

const json = Object.fromEntries(
	Object.entries(reports).map(([type, versions]) => [
		type,
		Object.fromEntries(
			sortedVersions(versions).map(([version, report]) => {
				const { errors, ...stats } = report;
				stats.rate = Number(((report.success / report.total) * 100).toFixed(1));
				report.rate = stats.rate;
				return [version, { ...stats, errors: sortedErrors(report) }];
			}),
		),
	]),
);
writeFileSync(REPORT_FILE, JSON.stringify(json, null, 2) + "\n", "utf-8");

// --- Console ----------------------------------------------------------------

for (const [type, versions] of Object.entries(reports)) {
	console.log(`\n=== ${type.toUpperCase()} ===\n`);
	if (versions.size === 0) {
		console.log("  Aucune fixture.");
		continue;
	}

	console.log(
		"Taux de transformation (succès = diagnostic produit ET valide)\n",
	);
	console.table(
		Object.fromEntries(
			sortedVersions(versions).map(([version, report]) => [
				`v${version}`,
				{
					total: report.total,
					invalide: report.invalid,
					inattendu: report.unexpected,
					succès: report.success,
					"taux %": report.rate,
				},
			]),
		),
	);

	for (const [version, report] of sortedVersions(versions)) {
		const errors = sortedErrors(report);
		if (errors.length === 0) continue;

		console.log(
			`\n${type} v${version} — ${errors.length} erreur(s) distincte(s), ${Math.min(TOP_ERRORS, errors.length)} plus fréquentes (nb de diagnostics) :\n`,
		);
		for (const entry of errors.slice(0, TOP_ERRORS)) {
			console.log(
				`  ${String(entry.count).padStart(4)}  [${entry.status}] ${entry.key}`,
			);
		}
	}
}

console.log(`\nDétail complet : ${REPORT_FILE}`);
