import { describe, expect, it } from "vitest";
import { isScopeError } from "@open-dpe-logement/utils";
import { parseXML, PackageError } from "../src/index.js";

/**
 * Contrat d'erreur de `parseXML` :
 *
 *   - `MALFORMED_XML` : le document n'est pas un XML bien formé (vide,
 *     tronqué, balise non fermée, plusieurs racines...)
 *   - `INVALID_XML` : XML bien formé, mais dont la racine ne porte aucun
 *     élément enfant (racine vide ou texte seul) — inexploitable comme
 *     DPE/Audit.
 *
 * Aucune entrée ne doit lever d'exception : toute erreur est retournée sous
 * forme de `Failure`.
 */

function expectFailure(xml: string, code: PackageError["code"]) {
	const result = parseXML(xml);
	expect(result.success).toBe(false);
	if (result.success) return;
	expect(result.error).toBeInstanceOf(PackageError);
	expect(isScopeError(result.error)).toBe(true);
	expect(result.error.code).toBe(code);
	expect(result.error.message).not.toBe("");
}

describe("parseXML — MALFORMED_XML", () => {
	it.each([
		["chaîne vide", ""],
		["espaces seuls", "  \n\t"],
		["texte non XML", "foo"],
		["document tronqué", "<dpe><a>1</a><b>"],
		["balise non fermée", "<dpe><a>1</dpe>"],
		["plusieurs racines", "<dpe><a>1</a></dpe><audit><b>2</b></audit>"],
		["plusieurs racines auto-fermantes", "<dpe/><audit/>"],
	])("%s", (_, xml) => {
		expectFailure(xml, "MALFORMED_XML");
	});

	it("localise l'erreur (ligne) dans le message", () => {
		const result = parseXML("<dpe>\n<a>1</dpe>");
		expect(result.success).toBe(false);
		if (result.success) return;
		expect(result.error.message).toMatch(/ligne 2/);
	});
});

describe("parseXML — INVALID_XML", () => {
	it.each([
		["racine vide", "<dpe></dpe>"],
		["racine auto-fermante", "<dpe/>"],
		["racine texte seul", "<dpe>foo</dpe>"],
		["racine numérique seule", "<dpe>12</dpe>"],
	])("%s", (_, xml) => {
		expectFailure(xml, "INVALID_XML");
	});
});

describe("parseXML — succès", () => {
	it("retourne les champs de la racine dépliée", () => {
		expect(parseXML("<dpe><foo>bar</foo></dpe>")).toEqual({
			success: true,
			data: { foo: "bar" },
		});
	});

	it("ignore la déclaration XML, les instructions de traitement et les commentaires", () => {
		const xml =
			"<?xml version='1.0' encoding='UTF-8'?>" +
			"<?xml-stylesheet href='style.xsl'?>" +
			"<!-- commentaire -->" +
			"<dpe><foo>bar</foo></dpe>";
		expect(parseXML(xml)).toEqual({ success: true, data: { foo: "bar" } });
	});
});
