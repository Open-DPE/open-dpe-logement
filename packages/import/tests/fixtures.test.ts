import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import { type audit, type dpe, parse } from "@open-dpe-logement/ademe-models";
import { describe, expect, it } from "vitest";
import { transform } from "../src/index.js";
import { ImportError, MappingError } from "../src/errors.js";

/**
 * Tests d'intégration sur le corpus réel.
 *
 * Issues légitimes de `transform` : diagnostic valide, `UNSUPPORTED_VERSION`
 * (v2/v2.1) ou `MappingError` (donnée source incompatible). Un diagnostic
 * invalide (`INVALID_DIAGNOSTIC`, bug du mapper) ou une exception fait
 * échouer le test.
 */

const UNSUPPORTED_VERSIONS = ["2", "2.1"];

/**
 * Taux de succès minimal par version supportée (diagnostic produit et
 * valide). Seuil de non-régression : à date, 96 % à 100 % selon la version
 * (cf. `npm run coverage`). À relever à mesure que le mapper progresse.
 */
const MIN_SUCCESS_RATE = 0.95;

/**
 * Fixture XML → DPE validé par `ademe-models`. Un échec lève : le corpus est
 * garanti valide par les tests d'`ademe-models`, l'ignorer masquerait une
 * fixture non couverte.
 */
function load(fixture: { id: string; xml: string }): dpe.DPELogementExistant {
	const parsed = parseXML(fixture.xml);
	if (!parsed.success) throw new Error(`${fixture.id} : ${parsed.error.message}`);

	const result = parse("dpe", parsed.data);
	if (!result.success) throw new Error(`${fixture.id} : ${result.error.message}`);

	return result.data;
}

const fixtures = (await loadFixtures("dpe")).map(load).map((data) => ({
	numero: data.numero_dpe,
	version: data.administratif.enum_version_id,
	data,
}));

const unsupported = fixtures.filter((f) =>
	UNSUPPORTED_VERSIONS.includes(f.version),
);
const supported = fixtures.filter(
	(f) => !UNSUPPORTED_VERSIONS.includes(f.version),
);

/** Nombre de succès par version supportée, alimenté par les tests unitaires. */
const successes = new Map<string, number>();

describe("transform — DPE, versions non supportées", () => {
	it.each(unsupported)(
		"$numero (v$version) : UNSUPPORTED_VERSION",
		({ data, version }) => {
			const result = transform({ type: "dpe", data });

			if (result.success) expect.fail("succès inattendu");
			expect(result.error).toBeInstanceOf(ImportError);
			expect(result.error.code).toBe("UNSUPPORTED_VERSION");
			expect(result.error.message).toContain(version);
		},
	);
});

describe("transform — DPE, versions supportées", () => {
	it.each(supported)(
		"$numero (v$version) : diagnostic valide ou MappingError",
		({ data, version }) => {
			const result = transform({ type: "dpe", data });

			if (result.success) {
				successes.set(version, (successes.get(version) ?? 0) + 1);
				return;
			}
			// Message explicite : INVALID_DIAGNOSTIC porte le détail Zod en cause.
			expect(result.error, String(result.error.cause ?? "")).toBeInstanceOf(
				MappingError,
			);
		},
	);

	// Exécuté après les tests par fixture (ordre de déclaration) : s'appuie
	// sur `successes`, pour ne pas rejouer 1 000+ transformations.
	it.each([...new Set(supported.map((f) => f.version))].sort())(
		`v%s : taux de succès ≥ ${MIN_SUCCESS_RATE * 100} %`,
		(version) => {
			const total = supported.filter((f) => f.version === version).length;
			const rate = (successes.get(version) ?? 0) / total;
			expect(rate).toBeGreaterThanOrEqual(MIN_SUCCESS_RATE);
		},
	);
});

describe("transform — Audit", () => {
	// Aucun corpus Audit à date : audit minimal, suffisant pour la recherche
	// de scénario qui précède tout mapping.
	const empty = { logement_collection: [] } as unknown as audit.Audit;

	it("scénario introuvable : SCENARIO_NOT_FOUND", () => {
		const result = transform({ type: "audit", data: empty, scenario: "0" });

		if (result.success) expect.fail("succès inattendu");
		expect(result.error).toBeInstanceOf(ImportError);
		expect(result.error.code).toBe("SCENARIO_NOT_FOUND");
		expect(result.error.message).toContain("0");
	});
});

describe("MappingError", () => {
	it("porte le chemin XML de la donnée incompatible", () => {
		const path = ["logement", "enveloppe", "mur_collection", 0];
		const error = new MappingError(path, "Référence introuvable");

		expect(error.code).toBe("MAPPING_ERROR");
		expect(error.path).toEqual(path);
		expect(error.message).toBe("Référence introuvable");
	});
});
