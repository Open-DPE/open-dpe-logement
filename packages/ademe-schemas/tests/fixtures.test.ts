import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import { describe, expect, it } from "vitest";
import { audit, dpe, ValidationError } from "../src/index.js";
import { DPE_VERSIONS } from "./samples.js";

/**
 * Tests sur le corpus réel `ademe-fixtures` (XML → `ademe-parser` → schéma).
 *
 * Contrat propre à `ademe-schemas` : les schémas valident l'intégralité du
 * corpus, sans exception, et écartent les champs personnels (cf. README,
 * section "Anonymisation" — le parser ne filtre plus rien en amont).
 *
 * Un échec de parsing XML fait échouer le test : l'ignorer masquerait une
 * fixture non couverte (le parser est testé en propre dans `ademe-parser`).
 */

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

/** Nombre maximal d'issues détaillées par fixture. */
const MAX_ISSUES = 20;

/** Longueur maximale d'un texte : une énumération liste jusqu'à 130+ valeurs. */
const MAX_LENGTH = 120;

/** Structure source non validée, pour comparaison avec le résultat. */
type Source = {
	administratif: Record<string, unknown>;
	dpe_immeuble?: { logement_visite_collection: unknown[] } | null | undefined;
};

/** Valeur de la donnée source au chemin d'une issue. */
function valueAt(input: unknown, path: readonly PropertyKey[]): unknown {
	return path.reduce<unknown>(
		(node, key) =>
			node !== null && typeof node === "object"
				? (node as Record<PropertyKey, unknown>)[key]
				: undefined,
		input,
	);
}

/** Message d'échec lisible : une ligne par issue (chemin, motif, valeur reçue). */
function describeError(error: ValidationError, input: unknown): string {
	const lines = error.issues.slice(0, MAX_ISSUES).map((issue) => {
		const path = issue.path.map(String).join(".") || "(racine)";
		const reason = issue.message.slice(0, MAX_LENGTH);
		const received = JSON.stringify(valueAt(input, issue.path)) ?? "undefined";
		return `- ${path} : ${reason} — reçu ${received.slice(0, MAX_LENGTH)}`;
	});
	if (error.issues.length > MAX_ISSUES) {
		lines.push(`… ${error.issues.length - MAX_ISSUES} autre(s) issue(s)`);
	}
	return [error.message, ...lines].join("\n");
}

/** Donnée validée ; une `ValidationError` fait échouer le test avec le détail. */
function validate<T>(parse: (data: unknown) => T, data: unknown): T {
	try {
		return parse(data);
	} catch (error) {
		if (!(error instanceof ValidationError)) throw error;
		return expect.fail(describeError(error, data));
	}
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

/** Nombre de logements visités, `null` si `dpe_immeuble` n'est pas renseigné. */
function logementsVisites(data: Pick<Source, "dpe_immeuble">): number | null {
	return data.dpe_immeuble?.logement_visite_collection.length ?? null;
}

describe("parseDPE — corpus DPE (ademe-fixtures)", async () => {
	const fixtures = await loadFixtures("dpe");

	it("dispose d'un corpus non vide", () => {
		expect(fixtures.length).toBeGreaterThan(0);
	});

	// Chaque version supportée est exercée par au moins une fixture réelle.
	it.each(DPE_VERSIONS)("couvre la version %s", (version) => {
		const tag = `<enum_version_id>${version}</enum_version_id>`;
		expect(fixtures.some((fixture) => fixture.xml.includes(tag))).toBe(true);
	});

	// Sans quoi la conservation de `dpe_immeuble` ne serait pas vérifiée.
	it("couvre les logements visités d'un immeuble", () => {
		const tag = "<logement_visite>";
		expect(fixtures.some((fixture) => fixture.xml.includes(tag))).toBe(true);
	});

	it.each(fixtures.map((fixture) => [fixture.id, fixture.xml]))(
		"%s",
		(id, xml) => {
			const data = parseXML(xml) as Source;
			const result = validate(dpe.parseDPE, data);

			expect(result.numero_dpe).toBe(id);
			expect(result.enum_version_id).toBe(
				data.administratif["enum_version_id"],
			);
			expect(logementsVisites(result)).toBe(logementsVisites(data));
			expect(personalFields(result)).toEqual([]);
		},
	);
});

// Aucune fixture Audit à date : suite ignorée tant que le corpus est vide
// (`it.each` sur une liste vide laisserait une suite sans test, en échec).
const audits = await loadFixtures("audit");

describe.skipIf(audits.length === 0)(
	"parseAudit — corpus Audit (ademe-fixtures)",
	() => {
		it.each(audits.map((fixture) => [fixture.id, fixture.xml]))(
			"%s",
			(id, xml) => {
				const data = parseXML(xml) as Source;
				const result = validate(audit.parseAudit, data);

				expect(result.numero_audit).toBe(id);
				expect(result.enum_version_audit_id).toBe(
					data.administratif["enum_version_audit_id"],
				);
				expect(logementsVisites(result)).toBe(logementsVisites(data));
				expect(personalFields(result)).toEqual([]);
			},
		);
	},
);
