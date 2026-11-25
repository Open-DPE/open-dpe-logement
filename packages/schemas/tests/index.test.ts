import { describe, expect, it } from "vitest";
import {
	ValidationError,
	parseDiagnostic,
	parseDiagnosticDto,
	serializeDiagnostic,
} from "../src/index.js";
import { DIAGNOSTIC, patchAt } from "./diagnostic/diagnostic.fixtures.js";
import { GENERATEURS } from "./generateur/generateurs.fixtures.js";
import { DIAGNOSTIC_COMPLET } from "./diagnostic/diagnostic-complet.fixtures.js";
import { MESSAGES, expectValid, tryParse } from "./helpers.js";

describe("parseDiagnostic", () => {
	it("retourne le diagnostic normalisé", () => {
		expect(parseDiagnostic(DIAGNOSTIC).enveloppe.murs[0]!._kind).toBe("mur");
	});

	it("lève une ValidationError sur une donnée invalide", () => {
		expect(() => parseDiagnostic({})).toThrow(ValidationError);
	});

	it("expose le chemin, depuis la racine, et le message des issues", () => {
		const result = tryParse(
			patchAt(DIAGNOSTIC, ["enveloppe", "ponts_thermiques", 0], {
				reference_mur: "inconnu",
			}),
		);
		if (result.success) throw new Error("succès inattendu");
		expect(result.error.issues).toEqual([
			{
				path: ["enveloppe", "ponts_thermiques", 0, "reference_mur"],
				message: MESSAGES.reference_inconnue,
			},
		]);
	});

	it("n'évalue pas les règles métier si un type est invalide", () => {
		const value = patchAt(DIAGNOSTIC, ["batiment"], {
			altitude: "0",
			annee_renovation: 1900,
		});
		const result = tryParse(value);
		if (result.success) throw new Error("succès inattendu");
		expect(result.error.issues.map(({ path }) => path.join("."))).toEqual([
			"batiment.altitude",
		]);
	});
});

describe("parseDiagnosticDto", () => {
	it("retourne le DTO, sans entité liée ni discriminant", () => {
		expect(parseDiagnosticDto(DIAGNOSTIC)).toEqual(DIAGNOSTIC);
	});

	it("normalise les références", () => {
		const value = patchAt(DIAGNOSTIC, ["enveloppe", "murs", 1, "position"], {
			reference_local_non_chauffe: "  GARAGE ",
		});
		expect(
			parseDiagnosticDto(value).enveloppe.murs[1]!.position
				.reference_local_non_chauffe,
		).toBe("garage");
	});

	it("lève une ValidationError sur une structure invalide", () => {
		expect(() => parseDiagnosticDto({})).toThrow(ValidationError);
	});

	it("contrôle les règles métier", () => {
		const value = patchAt(DIAGNOSTIC, ["batiment"], { annee_renovation: 1900 });
		expect(() => parseDiagnosticDto(value)).toThrow(ValidationError);
	});
});

describe("serializeDiagnostic", () => {
	it("restitue la donnée d'entrée", () => {
		expect(serializeDiagnostic(parseDiagnostic(DIAGNOSTIC))).toEqual(
			DIAGNOSTIC,
		);
	});

	it("retire les entités liées", () => {
		const json = JSON.stringify(
			serializeDiagnostic(parseDiagnostic(DIAGNOSTIC)),
		);
		expect(json).not.toContain('"local_non_chauffe":{');
		expect(json).not.toContain('"generateur":{');
		expect(json).not.toContain('"emetteur":{');
		expect(json).not.toContain('"mur":{');
		expect(json).not.toContain('"paroi":{');
	});

	it("retire le discriminant des parois", () => {
		const json = JSON.stringify(
			serializeDiagnostic(parseDiagnostic(DIAGNOSTIC)),
		);
		expect(json).not.toContain('"_kind"');
	});

	it("est l'inverse de parseDiagnostic après un passage par JSON", () => {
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
		const premier = parseDiagnostic(value);
		const second = parseDiagnostic(
			JSON.parse(JSON.stringify(serializeDiagnostic(premier))),
		);
		expect(serializeDiagnostic(second)).toEqual(serializeDiagnostic(premier));
	});

	it("lève une ValidationError si le diagnostic modifié n'est plus valide", () => {
		const diagnostic = parseDiagnostic(DIAGNOSTIC);
		diagnostic.batiment.annee_renovation = 1900;
		expect(() => serializeDiagnostic(diagnostic)).toThrow(ValidationError);
	});

	it("normalise les références à la sérialisation", () => {
		const value = patchAt(DIAGNOSTIC, ["enveloppe", "murs", 1, "position"], {
			reference_local_non_chauffe: "  GARAGE ",
		});
		const serialise = serializeDiagnostic(parseDiagnostic(value));
		expect(
			serialise.enveloppe.murs[1]!.position.reference_local_non_chauffe,
		).toBe("garage");
	});
});

describe("Aller-retour", () => {
	it("le diagnostic complet est valide", () => {
		expectValid(tryParse(DIAGNOSTIC_COMPLET));
	});

	it("parseDiagnostic puis serializeDiagnostic est stable sur toutes les variantes", () => {
		const premier = serializeDiagnostic(parseDiagnostic(DIAGNOSTIC_COMPLET));
		const second = serializeDiagnostic(
			parseDiagnostic(JSON.parse(JSON.stringify(premier))),
		);
		expect(second).toEqual(premier);
	});

	it("serializeDiagnostic conserve chaque entité", () => {
		const data = serializeDiagnostic(parseDiagnostic(DIAGNOSTIC_COMPLET));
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
