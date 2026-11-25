import { describe, expect, it } from "vitest";
import { GenerateurDto } from "../../src/generateur/generateur.js";
import * as g from "../../src/generateur/index.js";
import {
	isGenerateurChauffageCentral,
	isGenerateurChauffageDivise,
} from "../../src/chauffage/chauffage.systeme.js";
import { DIAGNOSTIC } from "../diagnostic/diagnostic.fixtures.js";
import { GENERATEURS } from "./generateurs.fixtures.js";
import { expectStructureIssue, expectValid, tryParse } from "../helpers.js";

type Garde = (value: g.Generateur) => boolean;

/** Gardes attendues pour chaque variante du catalogue. */
const GARDES: Record<keyof typeof GENERATEURS, Garde[]> = {
	chaudiere_gaz: [g.isChaudiere, g.isChaudiereCombustion, g.isChaudiereGaz],
	chaudiere_gaz_collective: [
		g.isChaudiere,
		g.isChaudiereCombustion,
		g.isChaudiereGaz,
	],
	chaudiere_fioul: [g.isChaudiere, g.isChaudiereCombustion, g.isChaudiereFioul],
	chaudiere_bois: [g.isChaudiere, g.isChaudiereCombustion, g.isChaudiereBois],
	chaudiere_charbon: [
		g.isChaudiere,
		g.isChaudiereCombustion,
		g.isChaudiereCharbon,
	],
	chaudiere_electrique: [g.isChaudiere, g.isChaudiereElectrique],
	poele_bouilleur: [g.isPoeleBouilleur],
	poele: [g.isPoeleOuInsert],
	radiateur_gaz: [g.isRadiateurGaz],
	convecteur: [g.isEmetteurElectrique],
	air_chaud_combustion: [
		g.isGenerateurAirChaud,
		g.isGenerateurAirChaudCombustion,
	],
	air_chaud_electrique: [
		g.isGenerateurAirChaud,
		g.isGenerateurAirChaudElectrique,
	],
	pac_air_air: [g.isPac, g.isPacAerothermique],
	pac_classique: [g.isPac, g.isPacGeothermique, g.isPacClassique],
	pac_hybride_gaz: [
		g.isPac,
		g.isPacGeothermique,
		g.isPacHybride,
		g.isPacHybrideGaz,
	],
	pac_hybride_fioul: [
		g.isPac,
		g.isPacGeothermique,
		g.isPacHybride,
		g.isPacHybrideFioul,
	],
	pac_hybride_bois: [
		g.isPac,
		g.isPacGeothermique,
		g.isPacHybride,
		g.isPacHybrideBois,
	],
	chauffe_eau_gaz: [g.isChauffeEau, g.isChauffeEauGaz],
	chauffe_eau_electrique: [g.isChauffeEau, g.isChauffeEauElectrique],
	chauffe_eau_thermodynamique: [g.isChauffeEau, g.isChauffeEauThermodynamique],
	climatiseur: [g.isClimatiseur],
	reseau_urbain: [g.isReseauUrbain],
	collectif_inconnu: [g.isGenerateurInconnu],
};

/** Ensemble des gardes de variante, pour les vérifications négatives. */
const TOUTES_GARDES = [...new Set(Object.values(GARDES).flat())];

/** Valide un générateur ajouté (non référencé) au diagnostic de référence. */
const parseGenerateur = (generateur: unknown) =>
	tryParse({
		...DIAGNOSTIC,
		generateurs: [...DIAGNOSTIC.generateurs, generateur],
	});

/** Générateur validé (structure seule) puis typé, pour tester les gardes. */
const valide = (generateur: unknown): g.Generateur =>
	GenerateurDto.parse(generateur);

describe("Générateurs", () => {
	for (const [nom, generateur] of Object.entries(GENERATEURS)) {
		describe(nom, () => {
			it("est valide", () => {
				expectValid(parseGenerateur(generateur));
			});
			it("satisfait ses gardes de type", () => {
				const value = valide(generateur);
				for (const garde of GARDES[nom as keyof typeof GENERATEURS])
					expect(garde(value), garde.name).toBe(true);
			});
			it("ne satisfait aucune autre garde de type", () => {
				const value = valide(generateur);
				const attendues = GARDES[nom as keyof typeof GENERATEURS];
				for (const garde of TOUTES_GARDES.filter((x) => !attendues.includes(x)))
					expect(garde(value), garde.name).toBe(false);
			});
		});
	}

	it("les gardes central et divisé couvrent tous les générateurs de chauffage", () => {
		for (const generateur of Object.values(GENERATEURS)) {
			const value = valide(generateur);
			if (!g.isGenerateurChauffage(value)) continue;
			expect(
				isGenerateurChauffageCentral(value) ||
					isGenerateurChauffageDivise(value),
				generateur.reference,
			).toBe(true);
		}
	});

	it("une PAC air/air est à la fois centrale et divisée", () => {
		const value = valide(GENERATEURS.pac_air_air);
		if (!g.isGenerateurChauffage(value))
			throw new Error("Générateur de chauffage attendu");
		expect(isGenerateurChauffageCentral(value)).toBe(true);
		expect(isGenerateurChauffageDivise(value)).toBe(true);
	});

	it.each([
		[
			"une énergie incompatible",
			{ ...GENERATEURS.poele, energie: "electricite" },
		],
		[
			"un poêle collectif",
			{
				...GENERATEURS.poele,
				position: {
					...(GENERATEURS.poele["position"] as object),
					generateur_collectif: true,
				},
			},
		],
		["un type inconnu", { ...GENERATEURS.chaudiere_gaz, type: "turbine" }],
	])("rejette %s", (_, generateur) => {
		expectStructureIssue(parseGenerateur(generateur), ["generateurs", 2]);
	});

	it.each(
		(
			[
				[
					"chauffe_eau_gaz",
					["generateur_collectif", "generateur_multi_batiment"],
				],
				[
					"convecteur",
					[
						"generateur_collectif",
						"generateur_multi_batiment",
						"position_volume_chauffe",
					],
				],
				[
					"poele",
					[
						"generateur_collectif",
						"generateur_multi_batiment",
						"position_volume_chauffe",
					],
				],
				[
					"radiateur_gaz",
					[
						"generateur_collectif",
						"generateur_multi_batiment",
						"position_volume_chauffe",
					],
				],
				[
					"reseau_urbain",
					[
						"generateur_collectif",
						"generateur_multi_batiment",
						"position_volume_chauffe",
					],
				],
				[
					"collectif_inconnu",
					["generateur_collectif", "position_volume_chauffe"],
				],
			] as const
		).flatMap(([nom, champs]) => champs.map((champ) => [nom, champ] as const)),
	)("rejette %s sans %s : aucune valeur par défaut", (nom, champ) => {
		const generateur = GENERATEURS[nom];
		const position = {
			...(generateur["position"] as object),
			[champ]: undefined,
		};
		expectStructureIssue(parseGenerateur({ ...generateur, position }), [
			"generateurs",
			2,
			"position",
			champ,
		]);
	});

	it("accepte un stockage indépendant sur une chaudière", () => {
		expectValid(
			parseGenerateur({
				...GENERATEURS.chaudiere_gaz,
				stockage: {
					volume: 300,
					position_volume_chauffe: true,
				},
			}),
		);
	});

	it("rejette un volume de stockage nul", () => {
		const generateur = GENERATEURS.chauffe_eau_electrique;
		expectStructureIssue(
			parseGenerateur({
				...generateur,
				stockage: { ...(generateur["stockage"] as object), volume: 0 },
			}),
			["generateurs", 2, "stockage"],
		);
	});

	it("rejette un chauffe-eau électrique sans orientation du ballon", () => {
		const generateur = GENERATEURS.chauffe_eau_electrique;
		const { ballon_vertical: _, ...stockage } = generateur[
			"stockage"
		] as Record<string, unknown>;
		expectStructureIssue(parseGenerateur({ ...generateur, stockage }), [
			"generateurs",
			2,
			"stockage",
		]);
	});

	it("rejette un diagnostic sans générateur", () => {
		expectStructureIssue(tryParse({ ...DIAGNOSTIC, generateurs: [] }), [
			"generateurs",
		]);
	});
});
