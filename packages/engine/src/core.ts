import { diagnostic } from "@open-dpe-logement/schemas";
import type { TableRepository } from "./tables/index.js";
import type { NonApplicable, Scenario } from "./rules/common.js";
import { type Registry } from "./registry.js";

export type Value<T> = T | NonApplicable;

export type Scope = Record<string, unknown>;

/**
 * Règle de calcul : `(ctx)` pour une règle globale, `(ctx, scope)` pour une
 * règle évaluée sur un élément (générateur, paroi…). Le type du scope
 * restreint les appels : une règle applicable aux seules chaudières déclare
 * un scope `Chaudiere`, et l'appelant doit passer par le guard correspondant.
 */
export type Rule<T, S extends Scope = Scope> = GlobalRule<T> | ScopedRule<T, S>;

type GlobalRule<T> = (ctx: Context) => Value<T>;

type ScopedRule<T, S extends Scope> = (ctx: Context, scope: S) => Value<T>;

/** Arguments de `get` après la clé : `[scope]` si la règle en déclare un. */
type ScopeArgs<R> = R extends (...args: infer A) => unknown
	? A extends [unknown, infer S]
		? [scope: S]
		: []
	: [];

export interface Context {
	readonly annee: number;
	readonly scenario: Scenario;
	readonly situation: diagnostic.Diagnostic;
	readonly tableRepository: TableRepository;

	get<K extends keyof Registry>(
		rule: K,
		...args: ScopeArgs<Registry[K]>
	): ReturnType<Registry[K]>;
}
