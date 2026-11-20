import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import { type audit, type dpe, parse } from "@open-dpe-logement/ademe-models";
import * as schemas from "@open-dpe-logement/schemas";
import { describe, expect, it } from "vitest";
import { map } from "../src/index.js";
import { PackageError } from "../src/errors.js";
import { EXPECTED_INVALID } from "./expected-invalid.js";

/**
 * Tests d'intégration sur le corpus réel.
 *
 * Non-régression par fixture (et non par taux) : chaque fixture doit produire
 * un diagnostic valide, sauf celles recensées dans `EXPECTED_INVALID`, qui
 * doivent être rejetées (`UNPROCESSABLE`) aux seuls chemins attendus. Une
 * fixture recensée devenue valide fait échouer le test : la retirer de la
 * liste. Le suivi des taux relève de `npm run coverage`.
 */

/**
 * Versions dont l'issue n'est pas vérifiée (références optionnelles : la
 * plupart des diagnostics ne sont pas reconstituables). Seuls l'absence
 * d'exception et le format d'erreur sont vérifiés.
 */
const UNVERIFIED_VERSIONS = new Set(["2", "2.1"]);

/**
 * Fixture XML → DPE validé par `ademe-models`. Un échec lève : le corpus est
 * garanti valide par les tests d'`ademe-models`, l'ignorer masquerait une
 * fixture non couverte.
 */
function load(fixture: { id: string; xml: string }): dpe.DPE {
	const parsed = parseXML(fixture.xml);
	if (!parsed.success)
		throw new Error(`${fixture.id} : ${parsed.error.message}`);

	const result = parse("dpe", parsed.data);
	if (!result.success)
		throw new Error(`${fixture.id} : ${result.error.message}`);

	return result.data;
}

/** Chemin d'issue normalisé : index de tableau remplacés par `*`. */
const normalizePath = (path: readonly PropertyKey[]): string =>
	path.map((part) => (typeof part === "number" ? "*" : String(part))).join(".");

const fixtures = (await loadFixtures("dpe")).map(load).map((data) => ({
	numero: data.numero_dpe,
	version: data.administratif.enum_version_id,
	data,
}));

const unverified = fixtures.filter((f) => UNVERIFIED_VERSIONS.has(f.version));
const verified = fixtures.filter((f) => !UNVERIFIED_VERSIONS.has(f.version));
const valid = verified.filter((f) => !(f.numero in EXPECTED_INVALID));
const invalid = verified.filter((f) => f.numero in EXPECTED_INVALID);

/** Erreur `UNPROCESSABLE` complète : validation en cause, diagnostic en `data`. */
function expectUnprocessable(error: unknown): schemas.PackageError {
	expect(error).toBeInstanceOf(PackageError);
	const packageError = error as PackageError;
	expect(packageError.code).toBe("UNPROCESSABLE");
	expect(packageError.data).not.toBeNull();
	expect(packageError.cause).toBeInstanceOf(schemas.PackageError);
	return packageError.cause as schemas.PackageError;
}

describe("map — DPE", () => {
	it("EXPECTED_INVALID ne recense que des fixtures du corpus", () => {
		const numeros = new Set(verified.map((f) => f.numero));
		const orphelins = Object.keys(EXPECTED_INVALID).filter(
			(numero) => !numeros.has(numero),
		);
		expect(orphelins).toEqual([]);
	});

	it.each(valid)("$numero (v$version) : diagnostic valide", ({ data }) => {
		const result = map({ type: "dpe", data });

		// Message explicite : chemins des issues de validation.
		if (!result.success) {
			const cause = expectUnprocessable(result.error);
			expect.fail(
				[...new Set(cause.issues.map((i) => normalizePath(i.path)))].join(
					", ",
				),
			);
		}
	});

	it.each(invalid)(
		"$numero (v$version) : UNPROCESSABLE attendu",
		({ numero, data }) => {
			const expected = EXPECTED_INVALID[numero]!;
			const result = map({ type: "dpe", data });

			if (result.success)
				expect.fail(
					`diagnostic désormais valide : retirer ${numero} de EXPECTED_INVALID`,
				);

			const cause = expectUnprocessable(result.error);
			const chemins = new Set(cause.issues.map((i) => normalizePath(i.path)));
			expect([...chemins].sort()).toEqual([...expected.chemins].sort());
		},
	);

	it.each(unverified)(
		"$numero (v$version) : diagnostic valide ou UNPROCESSABLE",
		({ data }) => {
			const result = map({ type: "dpe", data });
			if (!result.success) expectUnprocessable(result.error);
		},
	);
});

describe("map — Audit", () => {
	// Aucun corpus Audit à date : audit minimal, suffisant pour la recherche
	// de scénario qui précède tout mapping.
	const empty = { logement_collection: [] } as unknown as audit.Audit;

	it("scénario introuvable : BAD_REQUEST", () => {
		const result = map({
			type: "audit",
			data: empty,
			scenario: "0",
			etape: "0",
		});

		if (result.success) expect.fail("succès inattendu");
		expect(result.error).toBeInstanceOf(PackageError);
		expect(result.error.code).toBe("BAD_REQUEST");
		expect(result.error.message).toContain("0");
		expect((result.error as PackageError).data).toBeNull();
	});
});

describe("PackageError", () => {
	it("data vaut null par défaut", () => {
		const error = new PackageError("BAD_REQUEST", "Requête invalide");

		expect(error.data).toBeNull();
		expect(error.cause).toBeUndefined();
	});

	it("porte le diagnostic mappé et la cause", () => {
		const data = {} as schemas.diagnostic.DiagnosticSchema;
		const cause = new Error("cause");
		const error = new PackageError("UNPROCESSABLE", "Diagnostic invalide", {
			data,
			cause,
		});

		expect(error.code).toBe("UNPROCESSABLE");
		expect(error.data).toBe(data);
		expect(error.cause).toBe(cause);
	});
});
