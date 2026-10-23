import { describe, it, expect } from "vitest";
import { Cache, cacheKey, scopeKey } from "../../src/core/cache.js";

describe("scopeKey", () => {
	it("retourne null sans scope", () => {
		expect(scopeKey()).toBeNull();
	});

	it("retourne l'id d'une entité", () => {
		expect(scopeKey({ id: "mur-1", surface: 10 })).toBe("mur-1");
	});

	it("compose les id d'un scope composite, indépendamment de l'ordre des clés", () => {
		const systeme = { id: "s1" };
		const generateur = { id: "g1" };
		expect(scopeKey({ systeme, generateur, emetteur: null })).toBe(
			scopeKey({ emetteur: null, generateur, systeme }),
		);
		expect(scopeKey({ systeme, generateur, emetteur: null })).toBe(
			"emetteur=null,generateur=g1,systeme=s1",
		);
	});

	it("partage la clé entre deux scopes composites distincts portant les mêmes entités", () => {
		const baie = { id: "b1" };
		const masque = { id: "m1" };
		expect(scopeKey({ baie, masque })).toBe(scopeKey({ baie, masque }));
	});

	it("distingue deux membres sans id par leur identité", () => {
		const a = { valeur: 1 };
		const b = { valeur: 1 };
		expect(scopeKey({ x: a })).toBe(scopeKey({ x: a }));
		expect(scopeKey({ x: a })).not.toBe(scopeKey({ x: b }));
	});
});

describe("cacheKey", () => {
	it("règle globale", () => {
		expect(cacheKey("batiment . surface")).toBe("batiment . surface");
	});

	it("règle avec scope", () => {
		expect(cacheKey("enveloppe . mur . u", { id: "m1" })).toBe(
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
