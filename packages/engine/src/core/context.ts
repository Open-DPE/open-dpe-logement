import type { diagnostic } from "@open-dpe-logement/schemas";
import { Scenario } from "../types/index.js";
import type { Context, Scope } from "../core.js";
import type { TableRepository } from "../tables/index.js";
import { registry } from "../registry.js";
import { Cache, cacheKey } from "./cache.js";

type Props = {
	situation: diagnostic.Diagnostic;
	tableRepository: TableRepository;
	scenario?: Scenario;
};

type AnyRule = (ctx: Context, scope: Scope | undefined) => unknown;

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
		tableRepository: props.tableRepository,

		get(rule, ...args) {
			const scope = (args as unknown[])[0] as Scope | undefined;
			const key = cacheKey(rule, scope);

			if (cache.has(key)) return cache.get(key);

			if (pending.includes(key)) {
				throw new Error(
					`[Context] Cycle détecté : ${[...pending, key].join(" → ")}`,
				);
			}

			const fn = registry[rule] as AnyRule | undefined;
			if (!fn) throw new Error(`[Context] Règle inconnue : "${rule}"`);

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
