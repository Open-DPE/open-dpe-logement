import { describe, expect, it } from "vitest";
import { ISSUE_CODES, PackageError, parse, serialize } from "../src/index.js";
import { DIAGNOSTIC, patchAt } from "./diagnostic/diagnostic.fixtures.js";
import { GENERATEURS } from "./generateur/generateurs.fixtures.js";
import { DIAGNOSTIC_COMPLET } from "./diagnostic/diagnostic-complet.fixtures.js";

/** Diagnostic normalisé, l'échec du parse faisant échouer le test. */
const parsed = (data: unknown) => {
	const result = parse(data);
	if (!result.success) throw result.error;
	return result.data;
};

describe("parse", () => {
	it("retourne le diagnostic validé", () => {
		expect(parse(DIAGNOSTIC).success).toBe(true);
	});

	it("retourne une PackageError sur une donnée invalide", () => {
		const result = parse({});
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error).toBeInstanceOf(PackageError);
			expect((result.error as PackageError).issues.length).toBeGreaterThan(0);
		}
	});

	it("expose le code métier des issues", () => {
		const result = parse(
			patchAt(DIAGNOSTIC, ["enveloppe", "ponts_thermiques", 0], {
				reference_mur: "inconnu",
			}),
		);
		if (result.success) throw new Error("succès inattendu");
		const error = result.error as PackageError;
		// Le message (issues sérialisées en JSON) doit être constructible.
		expect(error.message).toContain("reference_mur");
		const issue = error.issues[0]!;
		expect(Object.keys(issue).sort()).toEqual(
			["code", "message", "params", "path"].sort(),
		);
		expect(issue.code).toBe("custom");
		expect(issue.path).toEqual([
			"enveloppe",
			"ponts_thermiques",
			0,
			"reference_mur",
		]);
		expect((issue as { params?: { code?: string } }).params?.code).toBe(
			ISSUE_CODES.NOT_FOUND,
		);
	});
});

describe("serialize", () => {
	it("restitue la donnée d'entrée", () => {
		expect(serialize(parsed(DIAGNOSTIC))).toEqual(DIAGNOSTIC);
	});

	it("retire les entités liées", () => {
		const json = JSON.stringify(serialize(parsed(DIAGNOSTIC)));
		expect(json).not.toContain('"local_non_chauffe":{');
		expect(json).not.toContain('"generateur":{');
		expect(json).not.toContain('"emetteur":{');
		expect(json).not.toContain('"mur":{');
		expect(json).not.toContain('"paroi":{');
	});

	it("retire le discriminant des parois", () => {
		const json = JSON.stringify(serialize(parsed(DIAGNOSTIC)));
		expect(json).not.toContain('"_kind"');
	});

	it("est l'inverse de parse après un passage par JSON", () => {
		// Cascade et générateurs supplémentaires : toutes les liaisons sont couvertes.
		const value = patchAt(
			{
				...DIAGNOSTIC,
				generateurs: [...DIAGNOSTIC.generateurs, GENERATEURS.chaudiere_fioul],
			},
			["chauffage"],
			{
				cascades: [
					{
						reference: "cascade",
						description: "",
						priorite: true,
						generateurs: ["chaudiere", "chaudiere-fioul"],
					},
				],
			},
		);
		const premier = parsed(value);
		const second = parsed(JSON.parse(JSON.stringify(serialize(premier))));
		expect(serialize(second)).toEqual(serialize(premier));
	});

	it("normalise les références à la sérialisation", () => {
		const value = patchAt(DIAGNOSTIC, ["enveloppe", "murs", 1, "position"], {
			reference_local_non_chauffe: "  GARAGE ",
		});
		const serialise = serialize(parsed(value));
		expect(
			serialise.enveloppe.murs[1]!.position.reference_local_non_chauffe,
		).toBe("garage");
	});
});

describe("Aller-retour", () => {
	it("le diagnostic complet est valide", () => {
		const result = parse(DIAGNOSTIC_COMPLET);
		if (!result.success)
			throw new Error(JSON.stringify((result.error as PackageError).issues));
		expect(result.success).toBe(true);
	});

	it("parse puis serialize est stable sur toutes les variantes", () => {
		const premier = serialize(parsed(DIAGNOSTIC_COMPLET));
		const second = serialize(parsed(JSON.parse(JSON.stringify(premier))));
		expect(second).toEqual(premier);
	});

	it("serialize conserve chaque entité", () => {
		const data = serialize(parsed(DIAGNOSTIC_COMPLET));
		const { enveloppe, chauffage, ecs, refroidissement } = DIAGNOSTIC_COMPLET;
		expect(data.enveloppe).toEqual(enveloppe);
		expect(data.chauffage).toEqual(chauffage);
		expect(data.ecs).toEqual(ecs);
		expect(data.refroidissement).toEqual(refroidissement);
		expect(data.generateurs.map((g) => g.reference)).toEqual(
			DIAGNOSTIC_COMPLET.generateurs.map((g) => g.reference),
		);
	});
});
