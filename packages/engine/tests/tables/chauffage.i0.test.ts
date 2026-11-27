import { describe, expect, it } from "vitest";
import tables from "../../src/tables/index.js";

const i0 = tables["chauffage . i0"];

/** Maison individuelle, inertie légère, chauffage central par radiateurs */
const MAISON = {
	type_batiment: "maison",
	type_chauffage: "central",
	chauffage_collectif: false,
	comptage_individuel: false,
	type_emission: "radiateur",
	inertie: "legere",
	regulation_zonale: false,
	type_regulation: "absent",
	type_programmation: "absent",
} as const;

describe("chauffage . i0", () => {
	it.each([
		["absent", 0.91],
		["central_sans_minimum_temperature", 0.9],
		["central_avec_minimum_temperature", 0.88],
	] as const)(
		"sans régulation pièce par pièce : programmation %s",
		(type_programmation, attendu) => {
			expect(i0.get({ ...MAISON, type_programmation })).toBe(attendu);
		},
	);

	// Cases inatteignables avant la séparation des tableaux (§8)
	it.each([
		["absent", 0.88],
		["central_sans_minimum_temperature", 0.87],
		["central_avec_minimum_temperature", 0.85],
	] as const)(
		"avec régulation pièce par pièce, sans dispositif zonal : programmation %s",
		(type_programmation, attendu) => {
			expect(
				i0.get({ ...MAISON, regulation_zonale: true, type_programmation }),
			).toBe(attendu);
		},
	);

	it.each([
		["sans_detection_presence", 0.82],
		["avec_detection_presence", 0.8],
	] as const)(
		"dispositif zonal %s : colonne par pièce, quelle que soit la programmation",
		(type_regulation, attendu) => {
			expect(
				i0.get({
					...MAISON,
					regulation_zonale: true,
					type_regulation,
					type_programmation: "central_avec_minimum_temperature",
				}),
			).toBe(attendu);
		},
	);

	it("plancher chauffant avec détection : lu sans la détection (« — »)", () => {
		expect(
			i0.get({
				...MAISON,
				type_emission: "plancher_chauffant",
				regulation_zonale: true,
				type_regulation: "avec_detection_presence",
			}),
		).toBe(0.86);
	});

	it("chauffage divisé : ligne propre du tableau avec régulation", () => {
		expect(
			i0.get({
				...MAISON,
				type_chauffage: "divise",
				regulation_zonale: true,
				type_programmation: "central_avec_minimum_temperature",
			}),
		).toBe(0.81);
	});

	it("chauffage divisé sans régulation : case non définie", () => {
		expect(() => i0.get({ ...MAISON, type_chauffage: "divise" })).toThrow(
			/I0 non défini/,
		);
	});

	it("immeuble à chauffage collectif : colonnes collectives", () => {
		const collectif = {
			...MAISON,
			type_batiment: "immeuble",
			chauffage_collectif: true,
		} as const;
		expect(
			i0.get({
				...collectif,
				type_programmation: "central_avec_minimum_temperature",
			}),
		).toBe(1.03);
		expect(
			i0.get({
				...collectif,
				regulation_zonale: true,
				type_regulation: "avec_detection_presence",
			}),
		).toBe(0.98);
	});
});
