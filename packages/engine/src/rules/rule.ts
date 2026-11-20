import type { Context } from "../context.js";
import type { NonApplicable } from "../types.js";

export type Value<T> = T | NonApplicable;

// Entité identifiée par sa référence `reference`
type Referenced<T> = T & { readonly reference: string };
type ReferencedScope = Referenced<Record<string, unknown>>;

// Value object identifiée par sa clé `_key`
type Keyed<T> = T & { readonly _key: PropertyKey };
type KeyedScope = Keyed<Record<string, unknown>>;

export type Scope = ReferencedScope | KeyedScope;

/**
 * Métadonnées d'une règle de calcul.
 *
 * Trois types de règles :
 * - globale : `(ctx)`, évaluée et mise en cache une seule fois ;
 * - scopée : `(ctx, scope)`, mise en cache par scope (`reference` ou `_key`) ;
 * - privée (`prive: true`) : `(ctx, args?)`, fonction pure réutilisable,
 *   évaluée à chaque appel, jamais mise en cache ni journalisée. `args` est
 *   libre et n'a pas besoin de référence ni de clé.
 */
export type RuleMeta = {
	titre: string;
	description?: string;
	note?: string;
	unite?: string;
	prive?: true;
	export?: boolean;
	source?: { texte: string; sections?: string[] };
	sources?: Array<{ texte: string; sections?: string[] }>;
	references?: Array<Record<string, string>>;
};

/**
 * Fonction d'évaluation : `(ctx)` pour une règle globale, `(ctx, scope)` sinon.
 */
type Evaluate = (ctx: Context, scope: never) => unknown;

/**
 * Règle documentée. Le type de `evaluate` est conservé tel quel : le scope
 * et la valeur retournée restent inférés par `ctx.get`.
 */
export type RuleDef<F extends Evaluate = Evaluate> = RuleMeta & {
	evaluate: F;
};

/** Règle privée : marquée `prive`, son argument est libre. */
export type PrivateRuleDef<F extends Evaluate = Evaluate> = RuleDef<F> & {
	prive: true;
};

// Surcharge déclarée en premier : `prive: true` la sélectionne. Le type de
// `evaluate` est conservé tel quel (argument requis, optionnel ou absent).
export function defineRule<F extends (ctx: Context, args?: any) => unknown>(
	def: RuleMeta & { prive: true; evaluate: F },
): PrivateRuleDef<F>;

export function defineRule<R>(
	def: RuleMeta & { evaluate: (ctx: Context) => R },
): RuleDef<(ctx: Context) => R>;

export function defineRule<S extends Scope, R>(
	def: RuleMeta & { evaluate: (ctx: Context, scope: S) => R },
): RuleDef<(ctx: Context, scope: S) => R>;

export function defineRule(def: RuleDef) {
	return def;
}

/** Vrai pour une règle privée : ni clé de cache, ni journalisation. */
export function isPrivateRuleDef(def: RuleDef): def is PrivateRuleDef {
	return def.prive === true;
}

type GlobalRule<T> = (ctx: Context) => Value<T>;
type ScopedRule<T, S extends Scope> = (ctx: Context, scope: S) => Value<T>;

/** Règle de calcul, déclarée via `defineRule`. */
export type Rule<T, S extends Scope = Scope> = RuleDef<
	GlobalRule<T> | ScopedRule<T, S>
>;
