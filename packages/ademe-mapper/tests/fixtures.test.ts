import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { dpe } from "@open-dpe-logement/ademe-models";
import { diagnostic } from "@open-dpe-logement/models";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { mapFromDPE } from "../src/from-ademe/index.js";
import { MappingError, SupportError } from "../src/from-ademe/errors.js";

/**
 * Tests d'intégration de `mapFromDPE` sur le corpus réel
 * `@open-dpe-logement/ademe-fixtures`, indépendants de son contenu (aucune
 * liste de fixtures ni seuil codé en dur) : le corpus peut être réactualisé
 * sans toucher aux tests.
 *
 * Pour chaque fixture :
 *   - version non supportée → `SupportError`
 *   - version supportée     → diagnostic valide (`diagnostic.Diagnostic`)
 *                             OU `MappingError` (incompatibilité de la donnée
 *                             source, voir README)
 * Toute autre issue (exception inattendue, diagnostic invalide) est un bug.
 *
 * Le suivi du taux de transformation relève de `npm run coverage`.
 *
 * Périmètre : DPE uniquement. `mapFromAudit` n'a pas encore de corpus.
 */

const UNSUPPORTED_VERSIONS = ["2", "2.1"];

// Validité des fixtures garantie par les tests d'`ademe-models` : `parse` ici
// n'est qu'une précondition de typage.
const fixtures = (await loadFixtures("dpe")).map((fixture) => {
	const input = dpe.DPELogementExistant.parse(fixture);
	return { numero: input.numero_dpe, version: input.administratif.enum_version_id, input };
});

const unsupported = fixtures.filter((f) => UNSUPPORTED_VERSIONS.includes(f.version));
const supported = fixtures.filter((f) => !UNSUPPORTED_VERSIONS.includes(f.version));

describe("mapFromDPE() — versions non supportées", () => {
	it.each(unsupported)("$numero (v$version) : SupportError", ({ input }) => {
		expect(() => mapFromDPE(input)).toThrow(SupportError);
	});
});

describe("mapFromDPE() — versions supportées", () => {
	it.each(supported)("$numero (v$version) : diagnostic valide ou MappingError", ({ input }) => {
		let output: diagnostic.Diagnostic;
		try {
			output = mapFromDPE(input);
		} catch (error) {
			// Incompatibilité documentée de la donnée source : issue légitime.
			if (error instanceof MappingError) return;
			throw error;
		}

		const result = diagnostic.Diagnostic.safeParse(output);
		expect(result.success, result.error && z.prettifyError(result.error)).toBe(true);
	});
});
