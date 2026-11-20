import type { diagnostic } from "@open-dpe-logement/schemas";
import { Scenario } from "@open-dpe-logement/schemas/common";
import {
	type Context,
	type RuleDef,
	type Scope,
	isPrivateRuleDef,
} from "../context.js";
import { registry } from "../rules/index.js";
import { Cache, cacheKey } from "./cache.js";

type Props = {
	situation: diagnostic.Diagnostic;
	scenario?: Scenario;
};

type AnyRule = (ctx: Context, scope: unknown) => unknown;

/** Contexte d'évaluation enrichi du journal des valeurs calculées. */
export interface EngineContext extends Context {
	/** Valeurs calculées, indexées par `règle` ou `règle [scope]`. */
	log(): ReadonlyMap<string, unknown>;
}

/**
 * Contexte d'évaluation d'une situation : chaque règle du registre est
 * évaluée à la demande (`get`), une seule fois par couple (règle, scope).
 */
export function createContext(props: Props): EngineContext {
	const cache = new Cache();
	// Pile des règles en cours d'évaluation, pour la détection de cycles.
	const pending: string[] = [];

	const context: EngineContext = {
		annee: new Date().getFullYear(),
		situation: props.situation,
		scenario: props.scenario ?? Scenario.conventionnel,

		get(rule, ...args) {
			const def = registry[rule] as RuleDef | undefined;
			if (!def) throw new Error(`[Context] Règle inconnue : "${rule}"`);

			// Règle privée : fonction pure évaluée à chaque appel, sans clé de
			// cache (son argument est libre) ni journalisation. Un cycle qui la
			// traverse est détecté sur la règle publique qui l'appelle.
			if (isPrivateRuleDef(def)) {
				return (def.evaluate as AnyRule)(context, args[0]) as never;
			}

			const scope = (args as unknown[])[0] as Scope | undefined;
			const key = cacheKey(rule, scope);

			if (cache.has(key)) return cache.get(key);

			if (pending.includes(key)) {
				throw new Error(
					`[Context] Cycle détecté : ${[...pending, key].join(" → ")}`,
				);
			}

			const fn = def.evaluate as AnyRule;

			pending.push(key);
			try {
				return cache.set(key, fn(context, scope)) as never;
			} finally {
				pending.pop();
			}
		},

		log() {
			return cache.all();
		},
	};

	return context;
}
