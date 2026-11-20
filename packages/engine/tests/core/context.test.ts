import { beforeEach, describe, expect, it, vi } from "vitest";
import type { diagnostic } from "@open-dpe-logement/schemas";


/**
 * Registre simulé : le contexte est testé indépendamment des règles métier.
 * `calls` compte les évaluations effectives de chaque règle.
 */
const calls = vi.hoisted(() => new Map<string, number>());

vi.mock("../../src/rules/index.js", () => {
	const track = (name: string) => calls.set(name, (calls.get(name) ?? 0) + 1);
	// Règle minimale au format `defineRule` : seul `evaluate` importe ici.
	const rule = (evaluate: (ctx: any, scope?: any) => unknown) => ({
		titre: "Règle de test",
		evaluate,
	});
	return {
		registry: {
			surface: rule((ctx) => {
				track("surface");
				return ctx.situation.batiment.surface_habitable;
			}),
			double: rule((ctx) => {
				track("double");
				return ctx.get("surface") * 2;
			}),
			"mur . surface": rule((_ctx, scope) => {
				track("mur . surface");
				return scope.surface;
			}),
			"systeme . cle": rule((_ctx, scope) => {
				track("systeme . cle");
				return `${scope.systeme.id}/${scope.generateur.id}`;
			}),
			scenario: rule((ctx) => ctx.scenario),
			zero: rule(() => {
				track("zero");
				return 0;
			}),
			"cycle . a": rule((ctx) => ctx.get("cycle . b")),
			"cycle . b": rule((ctx) => ctx.get("cycle . a")),
			erreur: rule(() => {
				throw new Error("échec de la règle");
			}),
			// Règle privée : argument libre (ni `id`, ni `reference`, ni `_key`).
			"prive . ajoute": {
				titre: "Ajoute un terme à la surface",
				prive: true,
				evaluate: (ctx: any, args?: any) => {
					track("prive . ajoute");
					return ctx.get("surface") + (args?.terme ?? 0);
				},
			},
			"utilise prive": rule((ctx) =>
				ctx.get("prive . ajoute", { terme: 1 }),
			),
		},
	};
});

const { createContext } = await import("../../src/core/context.js");

const situation = {
	batiment: { surface_habitable: 100 },
} as unknown as diagnostic.Diagnostic;


// Le registre réel n'expose pas ces règles : on contourne le typage de `get`.
type AnyContext = { get: (rule: string, scope?: object) => any };
const build = (scenario?: "conventionnel" | "depensier") =>
	createContext(
		scenario
			? { situation, scenario }
			: { situation },
	) as unknown as AnyContext & ReturnType<typeof createContext>;

beforeEach(() => calls.clear());

describe("createContext", () => {
	it("expose la situation et le scénario conventionnel par défaut", () => {
		const context = build();
		expect(context.situation).toBe(situation);
		expect(context.scenario).toBe("conventionnel");
		expect(context.get("scenario")).toBe("conventionnel");
	});

	it("utilise le scénario passé en argument", () => {
		expect(build("depensier").get("scenario")).toBe("depensier");
	});
});

describe("get", () => {
	it("évalue une règle globale et ses dépendances", () => {
		expect(build().get("double")).toBe(200);
	});

	it("évalue une règle une seule fois par contexte", () => {
		const context = build();
		context.get("double");
		context.get("double");
		context.get("surface");
		expect(calls.get("double")).toBe(1);
		expect(calls.get("surface")).toBe(1);
	});

	it("met en cache une valeur falsy", () => {
		const context = build();
		context.get("zero");
		context.get("zero");
		expect(calls.get("zero")).toBe(1);
	});

	it("isole le cache entre deux contextes", () => {
		build().get("surface");
		build().get("surface");
		expect(calls.get("surface")).toBe(2);
	});

	it("évalue une règle par scope", () => {
		const context = build();
		expect(context.get("mur . surface", { id: "m1", surface: 10 })).toBe(10);
		expect(context.get("mur . surface", { id: "m2", surface: 20 })).toBe(20);
		context.get("mur . surface", { id: "m1", surface: 10 });
		expect(calls.get("mur . surface")).toBe(2);
	});

	it("partage le cache entre scopes composites portant les mêmes entités", () => {
		const context = build();
		const systeme = { id: "s1" };
		const generateur = { id: "g1" };
		expect(context.get("systeme . cle", { systeme, generateur })).toBe("s1/g1");
		context.get("systeme . cle", { generateur, systeme });
		expect(calls.get("systeme . cle")).toBe(1);
	});

	it("détecte un cycle", () => {
		expect(() => build().get("cycle . a")).toThrow(
			/Cycle détecté : cycle \. a → cycle \. b → cycle \. a/,
		);
	});

	it("lève une erreur sur une règle inconnue", () => {
		expect(() => build().get("inconnue")).toThrow(/Règle inconnue/);
	});

	it("libère la pile après une erreur de règle", () => {
		const context = build();
		expect(() => context.get("erreur")).toThrow(/échec de la règle/);
		// Une nouvelle évaluation ne doit pas être prise pour un cycle.
		expect(() => context.get("erreur")).toThrow(/échec de la règle/);
	});
});

describe("get : règle privée", () => {
	it("évalue la règle à chaque appel, sans mise en cache", () => {
		const context = build();
		expect(context.get("prive . ajoute", { terme: 5 })).toBe(105);
		expect(context.get("prive . ajoute", { terme: 5 })).toBe(105);
		expect(calls.get("prive . ajoute")).toBe(2);
		// Les règles publiques dont elle dépend restent en cache.
		expect(calls.get("surface")).toBe(1);
	});

	it("accepte un appel sans argument", () => {
		expect(build().get("prive . ajoute")).toBe(100);
	});

	it("accepte un argument quelconque, y compris null ou primitif", () => {
		const context = build();
		expect(context.get("prive . ajoute", null as never)).toBe(100);
		expect(context.get("prive . ajoute", 42 as never)).toBe(100);
	});

	it("est évaluée depuis une règle publique", () => {
		const context = build();
		expect(context.get("utilise prive")).toBe(101);
		context.get("utilise prive");
		expect(calls.get("prive . ajoute")).toBe(1);
	});

	it("n'est pas journalisée", () => {
		const context = build();
		context.get("utilise prive");
		expect(Object.fromEntries(context.log())).toEqual({
			surface: 100,
			"utilise prive": 101,
		});
	});
});

describe("log", () => {
	it("journalise les valeurs calculées par règle et par scope", () => {
		const context = build();
		context.get("double");
		context.get("mur . surface", { id: "m1", surface: 10 });
		expect(Object.fromEntries(context.log())).toEqual({
			surface: 100,
			double: 200,
			"mur . surface [m1]": 10,
		});
	});
});
