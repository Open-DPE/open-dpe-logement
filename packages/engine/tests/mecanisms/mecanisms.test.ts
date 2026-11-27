import { Energie, Mois, Usage } from "@open-dpe-logement/schemas/common";
import { describe, expect, it } from "vitest";
import {
	createParMois,
	createPerformances,
	mergeParMois,
	mergePerformances,
	totalise,
} from "../../src/mecanisms/index.js";

describe("totalise", () => {
	it("ajoute le total aux valeurs", () => {
		expect(totalise({ a: 1, b: 2 })).toEqual({ a: 1, b: 2, total: 3 });
	});

	it("vaut 0 sans valeur", () => {
		expect(totalise({})).toEqual({ total: 0 });
	});
});

describe("createParMois", () => {
	it("évalue chaque mois une fois, dans l'ordre", () => {
		const mois: Mois[] = [];
		const result = createParMois((m) => mois.push(m));
		expect(mois).toEqual(Object.values(Mois));
		expect(Object.keys(result).sort()).toEqual(Object.values(Mois).sort());
		expect(result[Mois.decembre]).toBe(12);
	});
});

describe("mergeParMois", () => {
	it("additionne mois par mois", () => {
		const a = createParMois(() => 1);
		const b = createParMois((m) => (m === Mois.janvier ? 10 : 0));
		const result = mergeParMois(a, b);
		expect(result[Mois.janvier]).toBe(11);
		expect(result[Mois.fevrier]).toBe(1);
	});

	it("vaut 0 sans valeur", () => {
		expect(mergeParMois()[Mois.janvier]).toBe(0);
	});
});

describe("createPerformances", () => {
	const performances = createPerformances(({ usage, energie }) => {
		if (usage === Usage.chauffage) return energie === Energie.fioul ? 100 : 0;
		return usage === Usage.ecs && energie === Energie.electricite ? 20 : 0;
	});

	it("totalise par usage et globalement", () => {
		expect(performances.chauffage.fioul).toBe(100);
		expect(performances.chauffage.total).toBe(100);
		expect(performances.ecs.total).toBe(20);
		expect(performances.eclairage.total).toBe(0);
		expect(performances.total).toBe(120);
	});

	it("couvre tous les usages et toutes les énergies", () => {
		for (const usage of Object.values(Usage))
			for (const energie of Object.values(Energie))
				expect(performances[usage][energie]).toBeTypeOf("number");
	});

	it("fusionne usage par usage et énergie par énergie", () => {
		const result = mergePerformances(performances, performances);
		expect(result.chauffage.fioul).toBe(200);
		expect(result.ecs.electricite).toBe(40);
		expect(result.total).toBe(240);
	});

	it("vaut 0 sans performance à fusionner", () => {
		expect(mergePerformances().total).toBe(0);
	});
});
