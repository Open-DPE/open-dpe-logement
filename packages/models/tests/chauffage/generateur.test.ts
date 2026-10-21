import { describe, expect, it } from "vitest";
import type * as z from "zod";

import { Type } from "../../src/chauffage/generateur/enums.js";

import {
	Generateur,
	GenerateurPerformance,
	Chaudiere,
	ChaudiereCombustion,
	ChaudiereElectrique,
	PoeleBouilleur,
	PoeleOuInsert,
	GenerateurAirChaud,
	GenerateurAirChaudCombustion,
	GenerateurAirChaudElectrique,
	RadiateurGaz,
	EmetteurElectrique,
	Pac,
	PacAirAir,
	PacClassique,
	PacHybride,
	ReseauChaleur,
	GenerateurCollectifInconnu,
} from "../../src/chauffage/generateur/types.js";

import {
	isChaudiere,
	isChaudiereCombustion,
	isChaudiereElectrique,
	isPoeleBouilleur,
	isPoeleOuInsert,
	isGenerateurAirChaud,
	isGenerateurAirChaudCombustion,
	isGenerateurAirChaudElectrique,
	isRadiateurGaz,
	isEmetteurElectrique,
	isPac,
	isPacAirAir,
	isPacClassique,
	isPacHybride,
	isReseauChaleur,
	isGenerateurCollectifInconnu,
	isGenerateurMultiBatiment,
	isGenerateurDivise,
	isGenerateurCentral,
} from "../../src/chauffage/generateur/guards.js";

import {
	GENERATEURS,
	GENERATEUR_COLLECTIF_INCONNU,
	type GenerateurFixture,
	withPerformance,
} from "./generateur.fixtures.js";

/** Schéma de variante attendu pour chaque fixture, et union intermédiaire éventuelle. */
const SCHEMAS: Record<GenerateurFixture, z.ZodType[]> = {
	CHAUDIERE_COMBUSTION: [ChaudiereCombustion, Chaudiere],
	CHAUDIERE_ELECTRIQUE: [ChaudiereElectrique, Chaudiere],
	POELE_BOUILLEUR: [PoeleBouilleur],
	POELE_OU_INSERT: [PoeleOuInsert],
	GENERATEUR_AIR_CHAUD_COMBUSTION: [
		GenerateurAirChaudCombustion,
		GenerateurAirChaud,
	],
	GENERATEUR_AIR_CHAUD_ELECTRIQUE: [
		GenerateurAirChaudElectrique,
		GenerateurAirChaud,
	],
	RADIATEUR_GAZ: [RadiateurGaz],
	EMETTEUR_ELECTRIQUE: [EmetteurElectrique],
	PAC_AIR_AIR: [PacAirAir, Pac],
	PAC_CLASSIQUE: [PacClassique, Pac],
	PAC_HYBRIDE: [PacHybride, Pac],
	RESEAU_CHALEUR: [ReseauChaleur],
	GENERATEUR_COLLECTIF_INCONNU: [GenerateurCollectifInconnu],
};

const FIXTURES = Object.keys(GENERATEURS) as GenerateurFixture[];

/** Vérifie qu'un guard accepte exactement les fixtures attendues. */
function expectGuard(
	guard: (value: Generateur) => boolean,
	expected: GenerateurFixture[],
) {
	for (const name of FIXTURES) {
		expect(guard(GENERATEURS[name]), name).toBe(expected.includes(name));
	}
}

/**
 * Vérifie qu'un guard ne dépendant que du type accepte exactement les types attendus.
 * Les autres propriétés sont celles d'une fixture quelconque : seul `type` varie.
 */
function expectGuardType(
	guard: (value: Generateur) => boolean,
	expected: (Type | null)[],
) {
	for (const type of [...Type.options, null]) {
		const value = { ...GENERATEURS.CHAUDIERE_COMBUSTION, type } as Generateur;
		expect(guard(value), String(type)).toBe(expected.includes(type));
	}
}

describe("Fixtures valides", () => {
	it.each(FIXTURES)(
		"%s valide sa variante, Generateur et GenerateurPerformance",
		(name) => {
			const fixture = GENERATEURS[name];
			for (const schema of SCHEMAS[name]) {
				expect(schema.safeParse(fixture).success).toBe(true);
			}
			expect(Generateur.safeParse(fixture).success).toBe(true);
			expect(
				GenerateurPerformance.safeParse(withPerformance(fixture)).success,
			).toBe(true);
		},
	);
});

describe("Guards", () => {
	it("isChaudiere", () => {
		expectGuard(isChaudiere, ["CHAUDIERE_COMBUSTION", "CHAUDIERE_ELECTRIQUE"]);
		expectGuardType(isChaudiere, ["chaudiere"]);
	});
	it("isChaudiereCombustion", () => {
		expectGuard(isChaudiereCombustion, ["CHAUDIERE_COMBUSTION"]);
	});
	it("isChaudiereElectrique", () => {
		expectGuard(isChaudiereElectrique, ["CHAUDIERE_ELECTRIQUE"]);
	});
	it("isPoeleBouilleur", () => {
		expectGuard(isPoeleBouilleur, ["POELE_BOUILLEUR"]);
		expectGuardType(isPoeleBouilleur, ["poele_bouilleur"]);
	});
	it("isPoeleOuInsert", () => {
		expectGuard(isPoeleOuInsert, ["POELE_OU_INSERT"]);
		expectGuardType(isPoeleOuInsert, [
			"cuisiniere",
			"foyer_ferme",
			"insert",
			"poele",
		]);
	});
	it("isGenerateurAirChaud", () => {
		expectGuard(isGenerateurAirChaud, [
			"GENERATEUR_AIR_CHAUD_COMBUSTION",
			"GENERATEUR_AIR_CHAUD_ELECTRIQUE",
		]);
		expectGuardType(isGenerateurAirChaud, ["generateur_air_chaud"]);
	});
	it("isGenerateurAirChaudCombustion", () => {
		expectGuard(isGenerateurAirChaudCombustion, [
			"GENERATEUR_AIR_CHAUD_COMBUSTION",
		]);
	});
	it("isGenerateurAirChaudElectrique", () => {
		expectGuard(isGenerateurAirChaudElectrique, [
			"GENERATEUR_AIR_CHAUD_ELECTRIQUE",
		]);
	});
	it("isRadiateurGaz", () => {
		expectGuard(isRadiateurGaz, ["RADIATEUR_GAZ"]);
		expectGuardType(isRadiateurGaz, ["radiateur_gaz"]);
	});
	it("isEmetteurElectrique", () => {
		expectGuard(isEmetteurElectrique, ["EMETTEUR_ELECTRIQUE"]);
		expectGuardType(isEmetteurElectrique, [
			"convecteur_bi_jonction",
			"convecteur_electrique",
			"panneau_rayonnant_electrique",
			"plafond_rayonnant_electrique",
			"plancher_rayonnant_electrique",
			"radiateur_electrique",
			"radiateur_electrique_accumulation",
		]);
	});
	it("isPac", () => {
		expectGuard(isPac, ["PAC_AIR_AIR", "PAC_CLASSIQUE", "PAC_HYBRIDE"]);
		expectGuardType(isPac, [
			"pac_air_air",
			"pac_air_eau",
			"pac_eau_eau",
			"pac_eau_glycolee_eau",
			"pac_geothermique",
		]);
	});
	it("isPacAirAir", () => {
		expectGuard(isPacAirAir, ["PAC_AIR_AIR"]);
		expectGuardType(isPacAirAir, ["pac_air_air"]);
	});
	it("isPacClassique", () => {
		expectGuard(isPacClassique, ["PAC_CLASSIQUE"]);
	});
	it("isPacHybride", () => {
		expectGuard(isPacHybride, ["PAC_HYBRIDE"]);
	});
	it("isPacClassique / isPacHybride : la PAC air/air n'est ni classique ni hybride", () => {
		// Même avec une bi-énergie renseignée, une PAC air/air reste hors des deux familles.
		const pac = { ...GENERATEURS.PAC_AIR_AIR, bienergie: "gaz_naturel" };
		expect(isPacClassique(pac as unknown as Generateur)).toBe(false);
		expect(isPacHybride(pac as unknown as Generateur)).toBe(false);
	});
	it("isReseauChaleur", () => {
		expectGuard(isReseauChaleur, ["RESEAU_CHALEUR"]);
		expectGuardType(isReseauChaleur, ["reseau_chaleur"]);
	});
	it("isGenerateurCollectifInconnu", () => {
		expectGuard(isGenerateurCollectifInconnu, ["GENERATEUR_COLLECTIF_INCONNU"]);
		expectGuardType(isGenerateurCollectifInconnu, [null]);
	});
	it("isGenerateurMultiBatiment", () => {
		expectGuard(isGenerateurMultiBatiment, ["RESEAU_CHALEUR"]);
		expect(
			isGenerateurMultiBatiment({
				...GENERATEUR_COLLECTIF_INCONNU,
				position: {
					...GENERATEUR_COLLECTIF_INCONNU.position,
					generateur_multi_batiment: true,
				},
			}),
		).toBe(true);
	});
	it("isGenerateurDivise", () => {
		expectGuard(isGenerateurDivise, [
			"POELE_OU_INSERT",
			"GENERATEUR_AIR_CHAUD_COMBUSTION",
			"GENERATEUR_AIR_CHAUD_ELECTRIQUE",
			"RADIATEUR_GAZ",
			"EMETTEUR_ELECTRIQUE",
			"PAC_AIR_AIR",
		]);
		expectGuardType(isGenerateurDivise, [
			"convecteur_bi_jonction",
			"convecteur_electrique",
			"panneau_rayonnant_electrique",
			"plafond_rayonnant_electrique",
			"plancher_rayonnant_electrique",
			"radiateur_electrique",
			"radiateur_electrique_accumulation",
			"generateur_air_chaud",
			"pac_air_air",
			"cuisiniere",
			"foyer_ferme",
			"insert",
			"poele",
			"radiateur_gaz",
		]);
	});
	it("isGenerateurCentral", () => {
		expectGuard(isGenerateurCentral, [
			"CHAUDIERE_COMBUSTION",
			"CHAUDIERE_ELECTRIQUE",
			"POELE_BOUILLEUR",
			"GENERATEUR_AIR_CHAUD_COMBUSTION",
			"GENERATEUR_AIR_CHAUD_ELECTRIQUE",
			"PAC_AIR_AIR",
			"PAC_CLASSIQUE",
			"PAC_HYBRIDE",
			"RESEAU_CHALEUR",
			"GENERATEUR_COLLECTIF_INCONNU",
		]);
		expectGuardType(isGenerateurCentral, [
			"chaudiere",
			"generateur_air_chaud",
			"pac_air_air",
			"pac_air_eau",
			"pac_eau_eau",
			"pac_eau_glycolee_eau",
			"pac_geothermique",
			"poele_bouilleur",
			"reseau_chaleur",
			null,
		]);
	});
	it("tout type de générateur est central ou divisé", () => {
		for (const type of [...Type.options, null]) {
			const value = { ...GENERATEURS.CHAUDIERE_COMBUSTION, type } as Generateur;
			expect(
				isGenerateurCentral(value) || isGenerateurDivise(value),
				String(type),
			).toBe(true);
		}
	});
});
