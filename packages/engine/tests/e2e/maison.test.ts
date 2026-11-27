import { describe, expect, it } from "vitest";
import { loadCorpus } from "../../scripts/corpus.mjs";
import {
	REGLES,
	evalueDiagnostic,
	nomRegle,
	reglesNonFinies,
} from "./simulation.js";

/**
 * Tests end-to-end : sur toutes les maisons valides du corpus réel
 * (régénérable, hors dépôt), chaque règle publique est évaluée sur chaque
 * scope de son entité où elle est applicable, sans erreur ni valeur non finie.
 */

const corpus = await loadCorpus("maison");
const entrees = corpus.flatMap(({ id, source, version, diagnostic }) =>
	diagnostic ? [{ id, source, version, diagnostic }] : [],
);

/**
 * Règles sans cas dans le corpus des maisons, couvertes par des tests
 * unitaires : base collective + appoint individuel (§9.8,
 * `tests/rules/chauffage.base-appoint.test.ts`).
 */
const HORS_CORPUS = [
	"chauffage . installation . part base",
	"chauffage . installation . dht",
	"chauffage . installation . t",
];

describe.skipIf(entrees.length === 0)("Maison", () => {
	const evaluees = new Set<string>();
	const nonFinies = new Map<string, number>();

	it.each(entrees)(
		"$id ($source v$version) : sans erreur",
		({ diagnostic }) => {
			const simulation = evalueDiagnostic(diagnostic);
			for (const entree of simulation.log().keys())
				evaluees.add(nomRegle(entree));
			for (const regle of reglesNonFinies(simulation))
				nonFinies.set(regle, (nonFinies.get(regle) ?? 0) + 1);
		},
	);

	// Évalués après les tests ci-dessus.

	it("aucune valeur n'est non finie", () => {
		expect(Object.fromEntries(nonFinies)).toEqual({});
	});

	it("toutes les règles sont évaluées", () => {
		expect(
			REGLES.filter(
				(regle) => !evaluees.has(regle) && !HORS_CORPUS.includes(regle),
			),
		).toEqual([]);
	});
});
