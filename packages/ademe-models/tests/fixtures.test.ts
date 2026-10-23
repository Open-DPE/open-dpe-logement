import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { parse } from "../src/index.js";

/**
 * Tests sur le corpus réel `ademe-fixtures` (XML → `ademe-parser` → schéma).
 *
 * Contrat propre à `ademe-models` : les schémas valident l'intégralité du
 * corpus, sans exception, et écartent les champs personnels (cf. README,
 * section "Anonymisation" — le parser ne filtre plus rien en amont).
 *
 * Un échec de parsing XML fait échouer le test : l'ignorer masquerait une
 * fixture non couverte (le parser est testé en propre dans `ademe-parser`).
 */

/** Versions XSD DPE supportées : chacune doit être représentée dans le corpus. */
const DPE_VERSIONS = ["2", "2.1", "2.2", "2.3", "2.4", "2.5", "2.6"];

/** Champs personnels de `administratif` (README, section "Anonymisation"). */
const ANONYMIZED_ADMINISTRATIF_KEYS = [
	"nom_proprietaire",
	"siren_proprietaire",
	"nom_proprietaire_installation_commune",
	"diagnostiqueur",
	"auditeur",
	"consentement_proprietaire",
	"information_consentement_proprietaire",
	"information_formulaire_consentement",
	"enum_consentement_formulaire_id",
	"enum_commanditaire_id",
];

/** Nombre maximal d'erreurs Zod détaillées par fixture. */
const MAX_ISSUES = 20;

type Issue = z.core.$ZodIssue;

/** Nombre d'erreurs « feuilles » d'une liste d'issues (unions dépliées). */
function leafCount(issues: Issue[]): number {
	return issues.reduce(
		(n, issue) =>
			n +
			(issue.code === "invalid_union" && issue.errors.length
				? Math.min(...issue.errors.map(leafCount))
				: 1),
		0,
	);
}

/**
 * Aplati les erreurs Zod. Une union (versions DPE, DPE logement / immeuble)
 * ne rapporte par défaut qu'un « Invalid input » à sa racine : on descend dans
 * la branche la plus proche de la donnée, c'est-à-dire celle qui produit le
 * moins d'erreurs.
 */
function flatten(issues: Issue[], prefix: PropertyKey[] = []): Issue[] {
	return issues.flatMap((issue) => {
		const path = [...prefix, ...issue.path];
		if (issue.code !== "invalid_union" || !issue.errors.length) {
			return [{ ...issue, path }];
		}
		const closest = issue.errors.reduce((best, branch) =>
			leafCount(branch) < leafCount(best) ? branch : best,
		);
		return flatten(closest, path);
	});
}

/** Valeur de la donnée source au chemin d'une erreur. */
function valueAt(input: unknown, path: PropertyKey[]): unknown {
	return path.reduce<unknown>(
		(node, key) =>
			node !== null && typeof node === "object"
				? (node as Record<PropertyKey, unknown>)[key]
				: undefined,
		input,
	);
}

/** Une ligne par erreur : chemin, motif et valeur reçue. */
function describeIssue(issue: Issue, input: unknown): string {
	const path = issue.path.map(String).join(".") || "(racine)";
	const received = JSON.stringify(valueAt(input, issue.path)) ?? "undefined";
	// Énumérations : la liste des valeurs admises (jusqu'à 130+) noie l'erreur
	const reason =
		issue.code === "invalid_value"
			? `valeur hors énumération (${issue.values.length} valeurs admises)`
			: issue.message;
	return `- ${path} : ${reason} — reçu ${received}`;
}

/**
 * Message d'échec lisible : code de l'erreur, puis détail Zod (chemin, motif
 * et valeur reçue) lorsque l'erreur porte une `ZodError` en cause.
 */
function describeError(error: Error & { code?: string }, input?: unknown): string {
	const header = `${error.code ?? error.name} : ${error.message}`;
	if (!(error.cause instanceof z.ZodError)) return header;

	const issues = flatten(error.cause.issues);
	const lines = issues
		.slice(0, MAX_ISSUES)
		.map((issue) => describeIssue(issue, input));
	if (issues.length > MAX_ISSUES) {
		lines.push(`… ${issues.length - MAX_ISSUES} autre(s) erreur(s)`);
	}
	return [header, ...lines].join("\n");
}

/** Chemins des champs personnels encore présents dans le résultat validé. */
function personalFields(data: { administratif: object }): string[] {
	const administratif = data.administratif as Record<string, unknown>;
	const found = ANONYMIZED_ADMINISTRATIF_KEYS.filter(
		(key) => key in administratif,
	).map((key) => `administratif.${key}`);

	const adresses = (
		administratif["geolocalisation"] as
			{ adresses?: Record<string, unknown> } | undefined
	)?.adresses;
	if (adresses && "adresse_proprietaire" in adresses) {
		found.push("administratif.geolocalisation.adresses.adresse_proprietaire");
	}
	return found;
}

describe("parse('dpe') — corpus DPE (ademe-fixtures)", async () => {
	const fixtures = await loadFixtures("dpe");

	it("dispose d'un corpus non vide", () => {
		expect(fixtures.length).toBeGreaterThan(0);
	});

	// Remplace l'ancien échantillon-snapshot par version : chaque version
	// supportée est exercée par au moins une fixture réelle.
	it.each(DPE_VERSIONS)("couvre la version %s", (version) => {
		const tag = `<enum_version_id>${version}</enum_version_id>`;
		expect(fixtures.some((fixture) => fixture.xml.includes(tag))).toBe(true);
	});

	it.each(fixtures.map((fixture) => [fixture.id, fixture.xml]))(
		"%s",
		(id, xml) => {
			const parsed = parseXML(xml);
			if (!parsed.success) expect.fail(describeError(parsed.error));

			const result = parse("dpe", parsed.data);
			if (!result.success)
				expect.fail(describeError(result.error, parsed.data));

			expect(result.data.numero_dpe).toBe(id);
			expect(personalFields(result.data)).toEqual([]);
		},
	);
});

// Aucune fixture Audit à date : suite ignorée tant que le corpus est vide
// (`it.each` sur une liste vide laisserait une suite sans test, en échec).
const audits = await loadFixtures("audit");

describe.skipIf(audits.length === 0)(
	"parse('audit') — corpus Audit (ademe-fixtures)",
	() => {
		it.each(audits.map((fixture) => [fixture.id, fixture.xml]))(
			"%s",
			(_, xml) => {
				const parsed = parseXML(xml);
				if (!parsed.success) expect.fail(describeError(parsed.error));

				const result = parse("audit", parsed.data);
				if (!result.success)
					expect.fail(describeError(result.error, parsed.data));

				expect(personalFields(result.data)).toEqual([]);
			},
		);
	},
);
