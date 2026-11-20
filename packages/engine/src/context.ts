import { diagnostic } from "@open-dpe-logement/schemas";
import { type Scenario } from "@open-dpe-logement/schemas/common";
import type { NonApplicable } from "./types.js";
import { type Registry } from "./rules/index.js";

// Ré-export transitoire : les règles importent encore `defineRule` depuis ce
// fichier. À retirer une fois les imports repointés vers `rules/rule.js`.
export {
	type Scope,
	type RuleMeta,
	type RuleDef,
	type PrivateRuleDef,
	type Rule,
	type Value,
	defineRule,
	isPrivateRuleDef,
} from "./rules/rule.js";

/** Fonction d'évaluation d'une règle. */
type EvaluateOf<R> = R extends { evaluate: infer F } ? F : never;

/**
 * Arguments de `get` après la clé : ceux de `evaluate` sans le contexte.
 * `[]` (globale), `[scope]` (scopée), `[args]` ou `[args?]` (privée).
 */
export type ScopeArgs<R> =
	EvaluateOf<R> extends (ctx: never, ...args: infer A) => unknown ? A : [];

export type ValueOf<R> =
	EvaluateOf<R> extends (...args: never[]) => infer V ? V : never;

export type Context = {
	readonly annee: number;
	readonly scenario: Scenario;
	readonly situation: diagnostic.Diagnostic;

	/**
	 * Exécution d'une règle.
	 */
	get<K extends keyof Registry>(
		rule: K,
		...args: ScopeArgs<Registry[K]>
	): ValueOf<Registry[K]>;
};
