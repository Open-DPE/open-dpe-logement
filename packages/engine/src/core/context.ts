import type { diagnostic } from "@open-dpe-logement/schemas";
import { Scenario } from "@open-dpe-logement/schemas/common";
import { type Context } from "../context.js";
import { type RuleDef, type Scope, isPrivateRuleDef } from "../rules/rule.js";
import { registry } from "../rules/index.js";
import { Cache, cacheKey } from "./cache.js";

type AnyFormule = (ctx: Context, scope: unknown) => unknown;
type AnyCondition = (ctx: Context, scope: unknown) => boolean;

/**
 * Contexte d'évaluation d'une situation : chaque règle du registre est
 * évaluée à la demande (`evalue`), une seule fois par couple (règle, scope).
 */
export function createContext(
	situation: diagnostic.Diagnostic,
	scenario: Scenario = Scenario.conventionnel,
): Context {
	const cache = new Cache();
	// Pile des règles en cours d'évaluation, pour la détection de cycles.
	const pending: string[] = [];

	const definition = (rule: string): RuleDef => {
		const def = registry[rule as keyof typeof registry] as RuleDef | undefined;
		if (!def) throw new Error(`[Context] Règle inconnue : "${rule}"`);
		return def;
	};

	const applicable = (def: RuleDef, scope: unknown): boolean =>
		!def.condition || (def.condition as AnyCondition)(context, scope);

	const evalue = (rule: string, ...args: unknown[]): never => {
		const def = definition(rule);

		// Règle privée : fonction pure évaluée à chaque appel, sans clé de
		// cache (son argument est libre) ni journalisation. Un cycle qui la
		// traverse est détecté sur la règle publique qui l'appelle.
		if (isPrivateRuleDef(def)) {
			return (def.formule as AnyFormule)(context, args[0]) as never;
		}

		const scope = args[0] as Scope | undefined;
		const key = cacheKey(rule, scope);

		if (cache.has(key)) return cache.get(key) as never;

		if (pending.includes(key)) {
			throw new Error(
				`[Context] Cycle détecté : ${[...pending, key].join(" → ")}`,
			);
		}

		// Vérifiée une seule fois : une valeur en cache a passé la condition.
		if (!applicable(def, scope)) {
			throw new Error(`[Context] Règle non applicable : "${key}"`);
		}

		pending.push(key);
		try {
			return cache.set(
				key,
				(def.formule as AnyFormule)(context, scope),
			) as never;
		} finally {
			pending.pop();
		}
	};

	const context: Context = {
		annee: new Date().getFullYear(),
		situation,
		scenario,

		evalue: evalue as Context["evalue"],

		applicable: ((rule: string, scope?: unknown) =>
			applicable(definition(rule), scope)) as Context["applicable"],

		log() {
			return cache.all();
		},
	};

	return context;
}
