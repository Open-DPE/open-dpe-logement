import { beforeEach, describe, expect, it, vi } from "vitest";
import type { diagnostic } from "@open-dpe-logement/schemas";
import type { TableRepository } from "../../src/tables/index.js";

/**
 * Registre simulé : le contexte est testé indépendamment des règles métier.
 * `calls` compte les évaluations effectives de chaque règle.
 */
const calls = vi.hoisted(() => new Map<string, number>());

vi.mock("../../src/registry.js", () => {
	const track = (name: string) => calls.set(name, (calls.get(name) ?? 0) + 1);
	return {
		registry: {
			surface: (ctx: any) => {
				track("surface");
				return ctx.situation.batiment.surface_habitable;
			},
			double: (ctx: any) => {
				track("double");
				return ctx.get("surface") * 2;
			},
			"mur . surface": (_ctx: any, scope: any) => {
				track("mur . surface");
				return scope.surface;
			},
			"systeme . cle": (_ctx: any, scope: any) => {
				track("systeme . cle");
				return `${scope.systeme.id}/${scope.generateur.id}`;
			},
			scenario: (ctx: any) => ctx.scenario,
			zero: () => {
				track("zero");
				return 0;
			},
			"cycle . a": (ctx: any) => ctx.get("cycle . b"),
			"cycle . b": (ctx: any) => ctx.get("cycle . a"),
			erreur: () => {
				throw new Error("échec de la règle");
			},
		},
	};
});

const { createContext } = await import("../../src/core/context.js");

const situation = {
	batiment: { surface_habitable: 100 },
} as unknown as diagnostic.Diagnostic;
const tableRepository = { get: () => [], search: () => [] } as TableRepository;

// Le registre réel n'expose pas ces règles : on contourne le typage de `get`.
type AnyContext = { get: (rule: string, scope?: object) => any };
const build = (scenario?: "conventionnel" | "depensier") =>
	createContext(
		scenario
			? { situation, tableRepository, scenario }
			: { situation, tableRepository },
	) as unknown as AnyContext & ReturnType<typeof createContext>;

beforeEach(() => calls.clear());

describe("createContext", () => {
	it("expose la situation, le repository de tables et le scénario conventionnel par défaut", () => {
		const context = build();
		expect(context.situation).toBe(situation);
		expect(context.tableRepository).toBe(tableRepository);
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
