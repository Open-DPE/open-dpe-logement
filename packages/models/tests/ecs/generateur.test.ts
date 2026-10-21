import { describe, expect, it } from "vitest";

import { Type, EnergieEcs } from "../../src/ecs/generateur/enums.js";

import {
	Generateur,
	GenerateurPerformance,
	Chaudiere,
	ChaudiereCombustion,
	ChaudiereElectrique,
	ChauffeEau,
	ChauffeEauGaz,
	ChauffeEauElectrique,
	ChauffeEauThermodynamique,
	PoeleBouilleur,
	Pac,
	PacSimple,
	PacHybride,
	ReseauChaleur,
	GenerateurCollectifInconnu,
} from "../../src/ecs/generateur/types.js";

import {
	isChaudiere,
	isChaudiereCombustion,
	isChaudiereElectrique,
	isPoeleBouilleur,
	isChauffeEau,
	isChauffeEauGaz,
	isChauffeEauElectrique,
	isChauffeEauThermodynamique,
	isPac,
	isPacSimple,
	isPacHybride,
	isReseauChaleur,
	isGenerateurCollectifInconnu,
	isGenerateurMultiBatiment,
} from "../../src/ecs/generateur/guards.js";

import {
	CHAUDIERE_COMBUSTION,
	CHAUDIERE_ELECTRIQUE,
	CHAUFFE_EAU_GAZ,
	CHAUFFE_EAU_ELECTRIQUE,
	CHAUFFE_EAU_THERMODYNAMIQUE,
	POELE_BOUILLEUR,
	PAC_SIMPLE,
	PAC_HYBRIDE,
	RESEAU_CHALEUR,
	GENERATEUR_COLLECTIF_INCONNU,
	GENERATEURS,
	withPerformance,
} from "./generateur.fixtures.js";

/** Vérifie qu'un guard accepte exactement les fixtures attendues. */
function expectGuard(
	guard: (value: Generateur) => boolean,
	expected: Generateur[],
) {
	for (const generateur of GENERATEURS) {
		expect(guard(generateur), generateur.description).toBe(
			expected.includes(generateur),
		);
	}
}

/**
 * Vérifie qu'un guard ne dépendant que du type accepte exactement les types
 * attendus. Les variantes sont dérivées par spread (non valides au sens du
 * schéma, mais le guard ne lit que `type`).
 */
function expectTypeGuard(
	guard: (value: Generateur) => boolean,
	expected: Type[],
) {
	for (const type of Type.options) {
		const value = { ...PAC_SIMPLE, type } as Generateur;
		expect(guard(value), type).toBe(expected.includes(type));
	}
}

/**
 * Vérifie qu'un guard de chaudière / chauffe-eau accepte exactement les
 * énergies attendues pour un type donné.
 */
function expectEnergieGuard(
	guard: (value: Generateur) => boolean,
	base: Generateur,
	expected: EnergieEcs[],
) {
	for (const energie of EnergieEcs.options) {
		const value = { ...base, energie } as Generateur;
		expect(guard(value), energie).toBe(expected.includes(energie));
	}
}

const ENERGIES_HORS_ELECTRICITE = EnergieEcs.options.filter(
	(e) => e !== "electricite",
);

describe("Fixtures valides", () => {
	it("CHAUDIERE_COMBUSTION valide ChaudiereCombustion", () => {
		expect(ChaudiereCombustion.safeParse(CHAUDIERE_COMBUSTION).success).toBe(
			true,
		);
		expect(Chaudiere.safeParse(CHAUDIERE_COMBUSTION).success).toBe(true);
	});
	it("CHAUDIERE_ELECTRIQUE valide ChaudiereElectrique", () => {
		expect(ChaudiereElectrique.safeParse(CHAUDIERE_ELECTRIQUE).success).toBe(
			true,
		);
		expect(Chaudiere.safeParse(CHAUDIERE_ELECTRIQUE).success).toBe(true);
	});
	it("CHAUFFE_EAU_GAZ valide ChauffeEauGaz", () => {
		expect(ChauffeEauGaz.safeParse(CHAUFFE_EAU_GAZ).success).toBe(true);
		expect(ChauffeEau.safeParse(CHAUFFE_EAU_GAZ).success).toBe(true);
	});
	it("CHAUFFE_EAU_ELECTRIQUE valide ChauffeEauElectrique", () => {
		expect(ChauffeEauElectrique.safeParse(CHAUFFE_EAU_ELECTRIQUE).success).toBe(
			true,
		);
		expect(ChauffeEau.safeParse(CHAUFFE_EAU_ELECTRIQUE).success).toBe(true);
	});
	it("CHAUFFE_EAU_THERMODYNAMIQUE valide ChauffeEauThermodynamique", () => {
		expect(
			ChauffeEauThermodynamique.safeParse(CHAUFFE_EAU_THERMODYNAMIQUE).success,
		).toBe(true);
		expect(ChauffeEau.safeParse(CHAUFFE_EAU_THERMODYNAMIQUE).success).toBe(
			true,
		);
	});
	it("POELE_BOUILLEUR valide PoeleBouilleur", () => {
		expect(PoeleBouilleur.safeParse(POELE_BOUILLEUR).success).toBe(true);
	});
	it("PAC_SIMPLE valide PacSimple", () => {
		expect(PacSimple.safeParse(PAC_SIMPLE).success).toBe(true);
		expect(Pac.safeParse(PAC_SIMPLE).success).toBe(true);
	});
	it("PAC_HYBRIDE valide PacHybride", () => {
		expect(PacHybride.safeParse(PAC_HYBRIDE).success).toBe(true);
		expect(Pac.safeParse(PAC_HYBRIDE).success).toBe(true);
	});
	it("RESEAU_CHALEUR valide ReseauChaleur", () => {
		expect(ReseauChaleur.safeParse(RESEAU_CHALEUR).success).toBe(true);
	});
	it("GENERATEUR_COLLECTIF_INCONNU valide GenerateurCollectifInconnu", () => {
		expect(
			GenerateurCollectifInconnu.safeParse(GENERATEUR_COLLECTIF_INCONNU)
				.success,
		).toBe(true);
	});
	it.each(GENERATEURS.map((g) => [g.description, g] as const))(
		"%s valide Generateur et GenerateurPerformance",
		(_, generateur) => {
			expect(Generateur.safeParse(generateur).success).toBe(true);
			expect(
				GenerateurPerformance.safeParse(withPerformance(generateur)).success,
			).toBe(true);
		},
	);
});

describe("Guards", () => {
	it("isChaudiere", () => {
		expectGuard(isChaudiere, [CHAUDIERE_COMBUSTION, CHAUDIERE_ELECTRIQUE]);
		expectTypeGuard(isChaudiere, ["chaudiere"]);
	});
	it("isChaudiereCombustion", () => {
		expectGuard(isChaudiereCombustion, [CHAUDIERE_COMBUSTION]);
		expectEnergieGuard(
			isChaudiereCombustion,
			CHAUDIERE_COMBUSTION,
			ENERGIES_HORS_ELECTRICITE,
		);
	});
	it("isChaudiereElectrique", () => {
		expectGuard(isChaudiereElectrique, [CHAUDIERE_ELECTRIQUE]);
		expectEnergieGuard(isChaudiereElectrique, CHAUDIERE_COMBUSTION, [
			"electricite",
		]);
	});
	it("isPoeleBouilleur", () => {
		expectGuard(isPoeleBouilleur, [POELE_BOUILLEUR]);
		expectTypeGuard(isPoeleBouilleur, ["poele_bouilleur"]);
	});
	it("isChauffeEau", () => {
		expectGuard(isChauffeEau, [
			CHAUFFE_EAU_GAZ,
			CHAUFFE_EAU_ELECTRIQUE,
			CHAUFFE_EAU_THERMODYNAMIQUE,
		]);
		expectTypeGuard(isChauffeEau, [
			"chauffe_eau",
			"cet_air_ambiant",
			"cet_air_exterieur",
			"cet_air_extrait",
		]);
	});
	it("isChauffeEauGaz", () => {
		expectGuard(isChauffeEauGaz, [CHAUFFE_EAU_GAZ]);
		expectEnergieGuard(
			isChauffeEauGaz,
			CHAUFFE_EAU_GAZ,
			ENERGIES_HORS_ELECTRICITE,
		);
	});
	it("isChauffeEauElectrique", () => {
		expectGuard(isChauffeEauElectrique, [CHAUFFE_EAU_ELECTRIQUE]);
		expectEnergieGuard(isChauffeEauElectrique, CHAUFFE_EAU_GAZ, [
			"electricite",
		]);
	});
	it("isChauffeEauThermodynamique", () => {
		expectGuard(isChauffeEauThermodynamique, [CHAUFFE_EAU_THERMODYNAMIQUE]);
		expectTypeGuard(isChauffeEauThermodynamique, [
			"cet_air_ambiant",
			"cet_air_exterieur",
			"cet_air_extrait",
		]);
	});
	it("isPac", () => {
		expectGuard(isPac, [PAC_SIMPLE, PAC_HYBRIDE]);
		expectTypeGuard(isPac, [
			"pac_air_eau",
			"pac_eau_eau",
			"pac_eau_glycolee_eau",
			"pac_geothermique",
		]);
	});
	it("isPacSimple", () => {
		expectGuard(isPacSimple, [PAC_SIMPLE]);
	});
	it("isPacHybride", () => {
		expectGuard(isPacHybride, [PAC_HYBRIDE]);
	});
	it("isReseauChaleur", () => {
		expectGuard(isReseauChaleur, [RESEAU_CHALEUR]);
		expectTypeGuard(isReseauChaleur, ["reseau_chaleur"]);
	});
	it("isGenerateurCollectifInconnu", () => {
		expectGuard(isGenerateurCollectifInconnu, [GENERATEUR_COLLECTIF_INCONNU]);
		// Aucun type renseigné n'est accepté
		expectTypeGuard(isGenerateurCollectifInconnu, []);
	});
	it("isGenerateurMultiBatiment", () => {
		expectGuard(isGenerateurMultiBatiment, [RESEAU_CHALEUR]);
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
});
