import { describe, expect, it } from "vitest";
import { parseDiagnostic } from "../../src/diagnostic/diagnostic.js";
import * as g from "../../src/diagnostic/diagnostic.generateur.js";
import { DIAGNOSTIC } from "./diagnostic.fixtures.js";
import { GENERATEURS } from "./generateurs.fixtures.js";
import { expectStructureIssue, expectValid } from "../helpers.js";

type Garde = (value: g.Generateur) => boolean;

/** Gardes attendues pour chaque variante du catalogue. */
const GARDES: Record<keyof typeof GENERATEURS, Garde[]> = {
	chaudiere_gaz: [g.isChaudiere, g.isChaudiereCombustion, g.isChaudiereGaz],
	chaudiere_gaz_collective: [g.isChaudiere, g.isChaudiereGaz],
	chaudiere_fioul: [g.isChaudiere, g.isChaudiereCombustion, g.isChaudiereFioul],
	chaudiere_bois: [g.isChaudiere, g.isChaudiereCombustion, g.isChaudiereBois],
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
	pac_hybride_gaz: [g.isPac, g.isPacHybride, g.isPacHybrideGaz],
	pac_hybride_fioul: [g.isPac, g.isPacHybride, g.isPacHybrideFioul],
	pac_hybride_bois: [g.isPac, g.isPacHybride, g.isPacHybrideBois],
	chauffe_eau_gaz: [g.isChauffeEau, g.isChauffeEauGaz],
	chauffe_eau_electrique: [g.isChauffeEau, g.isChauffeEauElectrique],
	chauffe_eau_thermodynamique: [g.isChauffeEau, g.isChauffeEauThermodynamique],
	climatiseur: [g.isClimatiseur],
	reseau_urbain: [g.isReseauUrbain],
	collectif_inconnu: [g.isGenerateurCollectifInconnu],
};

/** Valide un générateur ajouté (non référencé) au diagnostic de référence. */
const parseGenerateur = (generateur: unknown) =>
	parseDiagnostic({
		...DIAGNOSTIC,
		generateurs: [...DIAGNOSTIC.generateurs, generateur],
	});

/** Générateur validé (structure seule) puis typé, pour tester les gardes. */
const valide = (generateur: unknown): g.Generateur =>
	g.Generateur.parse(generateur);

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
		});
	}

	it("les gardes central et divisé couvrent tous les générateurs de chauffage", () => {
		for (const generateur of Object.values(GENERATEURS)) {
			const value = valide(generateur);
			if (!g.isGenerateurChauffage(value)) continue;
			expect(
				g.isGenerateurChauffageCentral(value) ||
					g.isGenerateurChauffageDivise(value),
				generateur.reference,
			).toBe(true);
		}
	});

	it("une PAC air/air est à la fois centrale et divisée", () => {
		const value = valide(GENERATEURS.pac_air_air);
		expect(g.isGenerateurChauffageCentral(value)).toBe(true);
		expect(g.isGenerateurChauffageDivise(value)).toBe(true);
	});

	it("les usages sont dédoublonnés", () => {
		const value = valide({
			...GENERATEURS.chaudiere_gaz,
			usages: ["chauffage", "chauffage"],
		});
		expect(value.usages).toEqual(["chauffage"]);
	});

	it.each([
		[
			"un usage incompatible",
			{ ...GENERATEURS.climatiseur, usages: ["chauffage"] },
		],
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

	it("rejette un diagnostic sans générateur", () => {
		expectStructureIssue(parseDiagnostic({ ...DIAGNOSTIC, generateurs: [] }), [
			"generateurs",
		]);
	});
});
