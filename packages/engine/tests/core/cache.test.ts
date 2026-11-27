import { describe, expect, it } from "vitest";
import { Cache, cacheKey, scopeKey } from "../../src/core/cache.js";

describe("scopeKey", () => {
	it("retourne null sans scope", () => {
		expect(scopeKey()).toBeNull();
	});

	it("retourne la référence d'une entité sans membre objet", () => {
		expect(scopeKey({ reference: "mur-1", surface: 10, isolation: null })).toBe(
			"mur-1",
		);
	});

	it("retourne la clé d'un objet de valeur, en priorité sur la référence", () => {
		expect(scopeKey({ _key: "s1.e1" })).toBe("s1.e1");
		expect(scopeKey({ reference: "s1", _key: "s1.e1" })).toBe("s1.e1");
	});

	it("distingue deux entités de même référence par leurs membres", () => {
		const mur = { reference: "1", position: { surface: 10 } };
		const baie = { reference: "1", position: { surface: 10 } };
		expect(scopeKey(mur)).not.toBe(scopeKey(baie));
	});

	it("est stable pour une même entité", () => {
		const mur = { reference: "1", position: { surface: 10 } };
		expect(scopeKey(mur)).toBe(scopeKey(mur));
		expect(scopeKey({ ...mur })).toBe(scopeKey(mur));
	});

	it("partage la clé entre scopes composites, quel que soit l'ordre des membres", () => {
		const masque = { reference: "m1", hauteur: 10 };
		const baie = { reference: "b1" };
		expect(scopeKey({ ...masque, baie })).toBe(scopeKey({ baie, ...masque }));
	});

	it("distingue deux scopes composites portant des entités différentes", () => {
		const masque = { reference: "m1" };
		expect(scopeKey({ ...masque, baie: { reference: "b1" } })).not.toBe(
			scopeKey({ ...masque, baie: { reference: "b1" } }),
		);
	});

	it("lève une erreur sans référence ni clé", () => {
		expect(() => scopeKey({ surface: 10 } as never)).toThrow(/sans référence/);
	});
});

describe("cacheKey", () => {
	it("règle globale", () => {
		expect(cacheKey("batiment . surface")).toBe("batiment . surface");
	});

	it("règle avec scope", () => {
		expect(cacheKey("enveloppe . mur . u", { reference: "m1" })).toBe(
			"enveloppe . mur . u [m1]",
		);
	});
});

describe("Cache", () => {
	it("stocke et restitue une valeur", () => {
		const cache = new Cache();
		expect(cache.has("a")).toBe(false);
		expect(cache.set("a", 42)).toBe(42);
		expect(cache.has("a")).toBe(true);
		expect(cache.get("a")).toBe(42);
		expect(Object.fromEntries(cache.all())).toEqual({ a: 42 });
	});

	it("conserve une valeur falsy", () => {
		const cache = new Cache();
		cache.set("a", 0);
		expect(cache.has("a")).toBe(true);
		expect(cache.get("a")).toBe(0);
	});

	it("lève une erreur sur une clé non résolue", () => {
		expect(() => new Cache().get("a")).toThrow(/non résolue/);
	});
});
