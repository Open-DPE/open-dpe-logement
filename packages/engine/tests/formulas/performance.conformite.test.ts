import { describe, it, expect } from "vitest";
import * as models from "@open-dpe-logement/schemas";
import { abaques } from "@open-dpe-logement/engine-abaques";
import * as formulas from "../../src/rules/common/formulas.js";

/**
 * Conformité des valeurs codées en dur aux abaques de performance.
 *
 * `common.calcule_fcep` et `common.calcule_feges` codent leurs valeurs en dur
 * (`switch`) plutôt que d'interroger `abaques.performance.fcep` et
 * `abaques.performance.feges`, pour des raisons de performance : ces deux
 * fonctions sont appelées à chaque consommation, de chaque générateur, de
 * chaque système.
 *
 * La contrepartie est une duplication de la source de vérité. Ce fichier la
 * garde sous contrôle : toute divergence entre le code et l'abaque fait échouer
 * la suite, dans un sens comme dans l'autre.
 *
 * Voir le recensement des écarts, §2.8.
 */

const ENERGIES = Object.values(models.common.Energie.enum);
const USAGES = Object.values(models.common.Usage.enum);

/**
 * Divergences connues et non tranchées entre `fcep.csv` et `calcule_fcep`.
 * Chaque entrée est un arbitrage en attente, pas une tolérance : le test
 * verrouille l'état actuel des deux côtés pour qu'un changement unilatéral
 * soit visible.
 *
 * - `electricite_renouvelable` : l'abaque retient 0, le code 1.9. Voir §4.1 du
 *   recensement — la lecture de l'arrêté (§16.2 : la production autoconsommée
 *   est déduite de la consommation d'énergie finale servant aux étiquettes)
 *   reste à confirmer avant d'aligner l'un sur l'autre.
 * - `gaz_naturel` : absent de `fcep.csv`. L'abaque ne peut pas être branchée
 *   en l'état.
 */
const FCEP_DIVERGENCES: Record<string, { abaque: number | null; code: number }> =
	{
		[models.common.Energie.enum.electricite_renouvelable]: {
			abaque: 0,
			code: 1.9,
		},
		[models.common.Energie.enum.gaz_naturel]: { abaque: null, code: 1 },
	};

function fcepAbaque(energie: string): number | null {
	const abaque = abaques.performance.fcep;
	return abaque.search({ energie }, abaque.load()).at(0)?.fcep ?? null;
}

function fegesAbaque(energie: string, usage: string): number | null {
	const abaque = abaques.performance.feges;
	return abaque.search({ energie, usage }, abaque.load()).at(0)?.feges ?? null;
}

describe("common.fcep — conformité à abaques.performance.fcep", () => {
	const conformes = ENERGIES.filter((e) => !(e in FCEP_DIVERGENCES));

	it.each(conformes)("%s : code et abaque concordent", (energie) => {
		expect(formulas.calcule_fcep({ energie })).toBe(fcepAbaque(energie));
	});

	it.each(Object.keys(FCEP_DIVERGENCES))(
		"%s : divergence connue, en attente d'arbitrage (§2.8 / §4.1)",
		(energie) => {
			const attendu = FCEP_DIVERGENCES[energie];
			expect(fcepAbaque(energie)).toBe(attendu.abaque);
			expect(
				formulas.calcule_fcep({ energie: energie as models.common.Energie }),
			).toBe(attendu.code);
		},
	);

	it("toutes les énergies du modèle sont couvertes par l'abaque ou listées comme divergentes", () => {
		const manquantes = ENERGIES.filter(
			(e) => fcepAbaque(e) === null && !(e in FCEP_DIVERGENCES),
		);
		expect(manquantes).toEqual([]);
	});
});

describe("common.feges — conformité à abaques.performance.feges", () => {
	const combinaisons = ENERGIES.flatMap((energie) =>
		USAGES.map((usage) => ({ energie, usage })),
	);

	it.each(combinaisons)(
		"$energie / $usage : code et abaque concordent",
		({ energie, usage }) => {
			expect(formulas.calcule_feges({ energie, usage, reseau_id: null })).toBe(
				fegesAbaque(energie, usage),
			);
		},
	);
});
