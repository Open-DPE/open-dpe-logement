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

/** Message d'échec lisible : code et détail de l'erreur (Zod le cas échéant). */
function describeError(error: Error & { code?: string }): string {
	const detail =
		error.cause instanceof z.ZodError
			? z.prettifyError(error.cause)
			: error.message;
	return `${error.code ?? error.name} : ${detail}`;
}

/** Chemins des champs personnels encore présents dans le résultat validé. */
function personalFields(data: { administratif: object }): string[] {
	const administratif = data.administratif as Record<string, unknown>;
	const found = ANONYMIZED_ADMINISTRATIF_KEYS.filter(
		(key) => key in administratif,
	).map((key) => `administratif.${key}`);

	const adresses = (
		administratif["geolocalisation"] as
			| { adresses?: Record<string, unknown> }
			| undefined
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
			if (!result.success) expect.fail(describeError(result.error));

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
				if (!result.success) expect.fail(describeError(result.error));

				expect(personalFields(result.data)).toEqual([]);
			},
		);
	},
);
