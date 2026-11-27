import { beforeEach, describe, expect, it, vi } from "vitest";
import type { diagnostic } from "@open-dpe-logement/schemas";

/**
 * Registre simulé : le contexte est testé indépendamment des règles métier.
 * `calls` compte les évaluations effectives de chaque règle.
 */
const calls = vi.hoisted(() => new Map<string, number>());

vi.mock("../../src/rules/index.js", () => {
	const track = (name: string) => calls.set(name, (calls.get(name) ?? 0) + 1);
	// Règle minimale au format `defineRule` : `formule` et `condition`.
	const rule = (
		formule: (ctx: any, scope?: any) => unknown,
		condition?: (ctx: any, scope?: any) => boolean,
	) => ({
		titre: "Règle de test",
		formule,
		...(condition ? { condition } : {}),
	});
	return {
		registry: {
			surface: rule((ctx) => {
				track("surface");
				return ctx.situation.batiment.surface_habitable;
			}),
			double: rule((ctx) => {
				track("double");
				return ctx.evalue("surface") * 2;
			}),
			"mur . surface": rule((_ctx, scope) => {
				track("mur . surface");
				return scope.surface;
			}),
			"systeme . cle": rule((_ctx, scope) => {
				track("systeme . cle");
				return `${scope.reference}/${scope.generateur.reference}`;
			}),
			scenario: rule((ctx) => ctx.scenario),
			zero: rule(() => {
				track("zero");
				return 0;
			}),
			"cycle . a": rule((ctx) => ctx.evalue("cycle . b")),
			"cycle . b": rule((ctx) => ctx.evalue("cycle . a")),
			erreur: rule(() => {
				throw new Error("échec de la règle");
			}),
			// Règle privée : argument libre (ni `reference`, ni `_key`).
			"prive . ajoute": {
				titre: "Ajoute un terme à la surface",
				prive: true,
				formule: (ctx: any, args?: any) => {
					track("prive . ajoute");
					return ctx.evalue("surface") + (args?.terme ?? 0);
				},
			},
			"utilise prive": rule((ctx) =>
				ctx.evalue("prive . ajoute", { terme: 1 }),
			),
			// Règle scopée applicable aux seuls murs isolés.
			"mur . isolation": rule(
				(_ctx, scope) => {
					track("mur . isolation");
					return scope.epaisseur;
				},
				(_ctx, scope) => scope.epaisseur > 0,
			),
			// Règle globale applicable selon le scénario.
			depensier: rule(
				() => true,
				(ctx) => ctx.scenario === "depensier",
			),
		},
	};
});

const { createContext } = await import("../../src/core/context.js");

const situation = {
	batiment: { surface_habitable: 100 },
} as unknown as diagnostic.Diagnostic;

// Le registre réel n'expose pas ces règles : on contourne le typage du contexte.
type AnyContext = {
	evalue: (rule: string, scope?: object) => any;
	applicable: (rule: string, scope?: object) => boolean;
};
const build = (scenario?: "conventionnel" | "depensier") =>
	createContext(situation, scenario) as unknown as AnyContext &
		ReturnType<typeof createContext>;

const M1 = { reference: "m1", surface: 10 };
const M2 = { reference: "m2", surface: 20 };

beforeEach(() => calls.clear());

describe("createContext", () => {
	it("expose la situation et le scénario conventionnel par défaut", () => {
		const context = build();
		expect(context.situation).toBe(situation);
		expect(context.scenario).toBe("conventionnel");
		expect(context.evalue("scenario")).toBe("conventionnel");
	});

	it("utilise le scénario passé en argument", () => {
		expect(build("depensier").evalue("scenario")).toBe("depensier");
	});
});

describe("evalue", () => {
	it("évalue une règle globale et ses dépendances", () => {
		expect(build().evalue("double")).toBe(200);
	});

	it("évalue une règle une seule fois par contexte", () => {
		const context = build();
		context.evalue("double");
		context.evalue("double");
		context.evalue("surface");
		expect(calls.get("double")).toBe(1);
		expect(calls.get("surface")).toBe(1);
	});

	it("met en cache une valeur falsy", () => {
		const context = build();
		context.evalue("zero");
		context.evalue("zero");
		expect(calls.get("zero")).toBe(1);
	});

	it("expose l'année en cours", () => {
		expect(build().annee).toBe(new Date().getFullYear());
	});

	it("isole le cache entre deux contextes", () => {
		build().evalue("surface");
		build().evalue("surface");
		expect(calls.get("surface")).toBe(2);
	});

	it("évalue une règle par scope", () => {
		const context = build();
		expect(context.evalue("mur . surface", M1)).toBe(10);
		expect(context.evalue("mur . surface", M2)).toBe(20);
		context.evalue("mur . surface", M1);
		expect(calls.get("mur . surface")).toBe(2);
	});

	it("partage le cache entre scopes composites portant les mêmes entités", () => {
		const context = build();
		const systeme = { reference: "s1" };
		const generateur = { reference: "g1" };
		expect(context.evalue("systeme . cle", { ...systeme, generateur })).toBe(
			"s1/g1",
		);
		context.evalue("systeme . cle", { generateur, ...systeme });
		expect(calls.get("systeme . cle")).toBe(1);

		// Même référence, autre entité liée
		context.evalue("systeme . cle", {
			...systeme,
			generateur: { reference: "g1" },
		});
		expect(calls.get("systeme . cle")).toBe(2);
	});

	it("détecte un cycle", () => {
		expect(() => build().evalue("cycle . a")).toThrow(
			/Cycle détecté : cycle \. a → cycle \. b → cycle \. a/,
		);
	});

	it("lève une erreur sur une règle inconnue", () => {
		expect(() => build().evalue("inconnue")).toThrow(/Règle inconnue/);
	});

	it("refuse un scope sans référence ni clé", () => {
		expect(() => build().evalue("mur . surface", { surface: 10 })).toThrow(
			/sans référence/,
		);
	});

	it("libère la pile après une erreur de règle", () => {
		const context = build();
		expect(() => context.evalue("erreur")).toThrow(/échec de la règle/);
		// Une nouvelle évaluation ne doit pas être prise pour un cycle.
		expect(() => context.evalue("erreur")).toThrow(/échec de la règle/);
	});
});

describe("evalue : règle privée", () => {
	it("évalue la règle à chaque appel, sans mise en cache", () => {
		const context = build();
		expect(context.evalue("prive . ajoute", { terme: 5 })).toBe(105);
		expect(context.evalue("prive . ajoute", { terme: 5 })).toBe(105);
		expect(calls.get("prive . ajoute")).toBe(2);
		// Les règles publiques dont elle dépend restent en cache.
		expect(calls.get("surface")).toBe(1);
	});

	it("accepte un appel sans argument", () => {
		expect(build().evalue("prive . ajoute")).toBe(100);
	});

	it("accepte un argument quelconque, y compris null ou primitif", () => {
		const context = build();
		expect(context.evalue("prive . ajoute", null as never)).toBe(100);
		expect(context.evalue("prive . ajoute", 42 as never)).toBe(100);
	});

	it("est évaluée depuis une règle publique", () => {
		const context = build();
		expect(context.evalue("utilise prive")).toBe(101);
		context.evalue("utilise prive");
		expect(calls.get("prive . ajoute")).toBe(1);
	});

	it("n'est pas journalisée", () => {
		const context = build();
		context.evalue("utilise prive");
		expect(Object.fromEntries(context.log())).toEqual({
			surface: 100,
			"utilise prive": 101,
		});
	});
});

describe("get", () => {
	it("n'existe plus : evalue le remplace", () => {
		expect("get" in build()).toBe(false);
	});
});

describe("applicable", () => {
	const ISOLE = { reference: "m3", epaisseur: 10 };
	const NU = { reference: "m4", epaisseur: 0 };

	it("est vrai pour une règle sans condition", () => {
		expect(build().applicable("mur . surface", M1)).toBe(true);
		expect(build().applicable("double")).toBe(true);
	});

	it("applique la condition d'une règle scopée", () => {
		const context = build();
		expect(context.applicable("mur . isolation", ISOLE)).toBe(true);
		expect(context.applicable("mur . isolation", NU)).toBe(false);
	});

	it("applique la condition d'une règle globale", () => {
		expect(build().applicable("depensier")).toBe(false);
		expect(build("depensier").applicable("depensier")).toBe(true);
	});

	it("n'évalue pas la formule", () => {
		build().applicable("mur . isolation", ISOLE);
		expect(calls.get("mur . isolation")).toBeUndefined();
	});

	it("lève une erreur sur une règle inconnue", () => {
		expect(() => build().applicable("inconnue")).toThrow(/Règle inconnue/);
	});
});

describe("evalue : condition", () => {
	it("évalue une règle applicable", () => {
		expect(
			build().evalue("mur . isolation", { reference: "m3", epaisseur: 10 }),
		).toBe(10);
	});

	it("lève une erreur hors du périmètre de la règle, sans l'évaluer", () => {
		expect(() =>
			build().evalue("mur . isolation", { reference: "m4", epaisseur: 0 }),
		).toThrow('Règle non applicable : "mur . isolation [m4]"');
		expect(() => build().evalue("depensier")).toThrow(/non applicable/);
		expect(calls.get("mur . isolation")).toBeUndefined();
	});
});

describe("log", () => {
	it("journalise les valeurs calculées par règle et par scope", () => {
		const context = build();
		context.evalue("double");
		context.evalue("mur . surface", M1);
		expect(Object.fromEntries(context.log())).toEqual({
			surface: 100,
			double: 200,
			"mur . surface [m1]": 10,
		});
	});
});
