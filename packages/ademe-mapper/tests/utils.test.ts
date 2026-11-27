import { describe, expect, it } from "vitest";
import {
	createReference,
	createReferenceIntrouvable,
	findReference,
	findReferenceStricte,
	invalide,
} from "../src/utils.js";

type Item = { reference: string | null };

const items = (...references: (string | null)[]): Item[] =>
	references.map((reference) => ({ reference }));

const find = (
	candidates: (string | null | undefined)[],
	collection: Item[],
): Item | null => findReference(candidates, collection, (i) => i.reference);

describe("createReference", () => {
	it("joint les clés par `:`", () => {
		expect(createReference("mur", 0, "mur 1")).toBe("mur:0:mur 1");
	});

	it("ignore les clés null ou undefined", () => {
		expect(createReference("generateur", "chauffage", 0, 1, null)).toBe(
			"generateur:chauffage:0:1",
		);
		expect(createReference("baie", undefined, 2)).toBe("baie:2");
	});

	it("conserve les clés falsy non nulles", () => {
		expect(createReference("mur", 0, "")).toBe("mur:0:");
	});
});

describe("createReferenceIntrouvable", () => {
	it("conserve les références cherchées", () => {
		expect(createReferenceIntrouvable("mur 1", null, "baie 2")).toBe(
			"introuvable:mur 1:baie 2",
		);
	});

	it("sans référence cherchée", () => {
		expect(createReferenceIntrouvable(undefined)).toBe("introuvable");
	});
});

describe("findReferenceStricte", () => {
	it("ne retient pas une correspondance approchée", () => {
		const collection = items("mur 1 nord", "mur 2");
		const trouve = (candidates: (string | null)[]) =>
			findReferenceStricte(candidates, collection, (i) => i.reference);
		expect(trouve([null, "mur 2"])).toBe(collection[1]);
		expect(trouve(["mur 1"])).toBeNull();
	});
});

describe("invalide", () => {
	it("n'est jamais null : valeur admise d'une donnée facultative", () => {
		expect(invalide()).toBeUndefined();
	});
});

describe("findReference", () => {
	it("égalité stricte", () => {
		const collection = items("mur 1", "mur 2");
		expect(find(["mur 2"], collection)).toBe(collection[1]);
	});

	it("égalité stricte prioritaire sur une inclusion placée avant", () => {
		const collection = items("mur 1", "mur 10");
		expect(find(["mur 10"], collection)).toBe(collection[1]);
	});

	it("égalité stricte sur la seconde candidate prioritaire sur une inclusion de la première", () => {
		const collection = items("fenêtre 10", "mur 6");
		expect(find(["fenêtre 1", "mur 6"], collection)).toBe(collection[1]);
	});

	it("première candidate prioritaire en cas d'égalités multiples", () => {
		const collection = items("mur 6", "fenêtre 1");
		expect(find(["fenêtre 1", "mur 6"], collection)).toBe(collection[1]);
	});

	it("inclusion unique, dans les deux sens", () => {
		const collection = items("mur 1 nord", "plancher bas");
		expect(find(["mur 1"], collection)).toBe(collection[0]);
		expect(find(["plancher bas 1"], collection)).toBe(collection[1]);
	});

	it("inclusion ambiguë non résolue", () => {
		expect(find(["mur 1"], items("mur 10", "mur 11"))).toBeNull();
	});

	it("inclusion ambiguë sur une candidate, unique sur la suivante", () => {
		const collection = items("mur 10", "mur 11", "porte 2 est");
		expect(find(["mur 1", "porte 2"], collection)).toBe(collection[2]);
	});

	it("candidates vides ou nulles ignorées", () => {
		const collection = items("mur 1");
		expect(find([null, undefined, ""], collection)).toBeNull();
		expect(find([null, "mur 1"], collection)).toBe(collection[0]);
	});

	it("éléments sans référence ignorés", () => {
		const collection = items(null, "mur 1");
		expect(find(["mur"], collection)).toBe(collection[1]);
	});

	it("aucune correspondance", () => {
		expect(find(["porte 1"], items("mur 1"))).toBeNull();
		expect(find(["mur 1"], [])).toBeNull();
	});
});
