import { describe, expect, expectTypeOf, it } from "vitest";
import { parseDiagnostic, parseDiagnosticDto } from "../src/index.js";
import type { batiment, chauffage, enveloppe } from "../src/index.js";
import { isMaison } from "../src/batiment/batiment.js";
import {
	isSystemeCentral,
	isSystemeHydraulique,
} from "../src/chauffage/chauffage.systeme.js";
import { isFenetre } from "../src/enveloppe/enveloppe.baie.js";
import {
	isPontThermiqueAutre,
	isPontThermiqueBaieMur,
} from "../src/enveloppe/enveloppe.pont-thermique.js";
import { DIAGNOSTIC } from "./diagnostic/diagnostic.fixtures.js";

const metier = parseDiagnostic(DIAGNOSTIC);
const dto = parseDiagnosticDto(DIAGNOSTIC);

describe("Gardes", () => {
	it("discriminent un modèle métier", () => {
		const [systeme] = metier.chauffage.installations[0]!.systemes;
		if (!isSystemeHydraulique(systeme!))
			throw new Error("Système hydraulique attendu");
		expectTypeOf(systeme).toEqualTypeOf<chauffage.systeme.SystemeHydraulique>();
		expect(systeme.reseau.emissions[0]!.emetteur).toBeDefined();

		if (!isMaison(metier.batiment)) throw new Error("Maison attendue");
		expectTypeOf(metier.batiment).toExtend<batiment.Maison>();
	});

	it("discriminent un DTO", () => {
		const [systeme] = dto.chauffage.installations[0]!.systemes;
		if (!isSystemeHydraulique(systeme!))
			throw new Error("Système hydraulique attendu");
		expectTypeOf(
			systeme,
		).toEqualTypeOf<chauffage.systeme.SystemeHydrauliqueDto>();
		expect(systeme.reseau.emissions[0]).not.toHaveProperty("emetteur");

		if (!isMaison(dto.batiment)) throw new Error("Maison attendue");
		expectTypeOf(dto.batiment).toExtend<batiment.MaisonDto>();
	});

	// La surcharge métier est déclarée en dernier : c'est elle que retient `filter`.
	it("filtrent une collection métier", () => {
		const systemes = metier.chauffage.installations
			.flatMap((installation) => installation.systemes)
			.filter(isSystemeCentral);
		expectTypeOf(systemes).toEqualTypeOf<chauffage.systeme.SystemeCentral[]>();
		expect(systemes).not.toHaveLength(0);

		const baies = metier.enveloppe.baies.filter(isFenetre);
		expectTypeOf(baies).toEqualTypeOf<enveloppe.baie.Fenetre[]>();
		expect(baies).not.toHaveLength(0);

		const ponts = metier.enveloppe.ponts_thermiques.filter(
			isPontThermiqueBaieMur,
		);
		expectTypeOf(ponts).toEqualTypeOf<
			enveloppe.pontThermique.PontThermiqueBaieMur[]
		>();
		expect(ponts).not.toHaveLength(0);
	});

	// Seule variante sans mur : l'écarter suffit pour y accéder.
	it("écartent un pont thermique sans mur", () => {
		const [pont] = metier.enveloppe.ponts_thermiques;
		if (isPontThermiqueAutre(pont!)) throw new Error("Mur attendu");
		expectTypeOf(pont!.mur).toEqualTypeOf<enveloppe.mur.Mur>();
		expect(pont!.mur).toBe(metier.enveloppe.murs[0]);
	});
});
