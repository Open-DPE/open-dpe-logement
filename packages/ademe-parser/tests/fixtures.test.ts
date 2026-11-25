import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { describe, expect, it } from "vitest";
import { parseXML } from "../src/index.js";
import {
	isBooleanTag,
	isCollectionTag,
	isEnumTag,
	isReferenceTag,
	isStringOnlyTag,
} from "../src/parser.js";

/**
 * Tests sur le corpus réel `ademe-fixtures` : chaque XML doit être parsé sans
 * erreur, et l'objet produit doit respecter les conventions de normalisation
 * documentées dans le README, en tout point de l'arbre.
 *
 * La conformité aux schémas XSD n'est PAS vérifiée ici (responsabilité
 * d'`ademe-schemas`) : seule la forme produite par le parser l'est.
 */

/** Nombre maximal de violations rapportées par fixture (lisibilité des échecs). */
const MAX_VIOLATIONS = 20;

/**
 * Parcourt récursivement l'arbre normalisé et retourne la liste des
 * violations des conventions de normalisation, sous la forme `chemin : motif`.
 */
function violations(node: unknown, path = ""): string[] {
	if (Array.isArray(node)) {
		return node.flatMap((item, index) => violations(item, `${path}[${index}]`));
	}
	if (node === null || typeof node !== "object") return [];

	const found: string[] = [];
	for (const [key, value] of Object.entries(node)) {
		const at = path ? `${path}.${key}` : key;
		const check = (ok: boolean, reason: string) => {
			if (!ok) found.push(`${at} : ${reason} (${JSON.stringify(value)})`);
		};

		// Un contenu vide est toujours converti en `null` (ou `[]` pour une collection).
		check(value !== "", "chaîne vide non convertie en null");
		check(!Number.isNaN(value), "NaN");
		check(
			typeof value !== "string" || !/&#x?[0-9a-f]+;/i.test(value),
			"référence de caractère non décodée",
		);

		if (isCollectionTag(key)) {
			check(Array.isArray(value), "collection non aplatie en tableau");
			check(
				!Array.isArray(value) || !value.includes(null),
				"élément de collection vide",
			);
		} else if (isReferenceTag(key)) {
			check(
				value === null ||
					(typeof value === "string" &&
						value === value.toLowerCase().trim().replace(/\s+/g, " ")),
				"référence non normalisée",
			);
		} else if (isEnumTag(key)) {
			check(value === null || typeof value === "string", "énumération non string");
		} else if (isBooleanTag(key)) {
			check(value === null || typeof value === "boolean", "s_oui_non non boolean");
		} else if (isStringOnlyTag(key)) {
			// `description_travaux` : porteur d'enfants dans les Audits.
			check(
				value === null || typeof value === "string" || typeof value === "object",
				"champ texte converti",
			);
		}

		found.push(...violations(value, at));
	}
	return found;
}

describe("parseXML — corpus DPE (ademe-fixtures)", async () => {
	const fixtures = await loadFixtures("dpe");

	it("dispose d'un corpus non vide", () => {
		expect(fixtures.length).toBeGreaterThan(0);
	});

	it.each(fixtures.map((fixture) => [fixture.id, fixture.xml]))(
		"%s",
		(id, xml) => {
			const data = parseXML(xml) as Record<string, unknown>;
			// La racine `<dpe>` est dépliée : l'objet retourné porte directement ses champs.
			expect(data["numero_dpe"]).toBe(id);

			expect(violations(data).slice(0, MAX_VIOLATIONS)).toEqual([]);
		},
	);
});
