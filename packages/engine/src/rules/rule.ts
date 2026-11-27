import type { Context } from "../context.js";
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
 * `titre` : titre de la règle
 * `description` : description de la règle
 * `note` : note explicative
 * `unite` : unité de la valeur retournée
 * `prive` : indique si la règle est privée (non mise en cache ni journalisée)
 * `export` : indique si la règle doit être exportée publiquement
 * `source` : source principale de la règle
 * `sources` : sources complémentaires de la règle
 * `references` : références externes (issues, articles, etc.)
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
	/**
	 * @deprecated
	 */
	export?: boolean;
	source?: { texte: string; sections?: string[] };
	sources?: Array<{ texte: string; sections?: string[] }>;
	references?: Array<Record<string, string>>;
};

/**
 * Formule : `(ctx)` pour une règle globale, `(ctx, scope)` sinon.
 */
type Formule = (ctx: Context, scope: never) => unknown;

/**
 * Condition d'applicabilité : `(ctx)` pour une règle globale, `(ctx, scope)`
 * sinon. Pour une règle scopée, c'est un prédicat de type : le scope large
 * qu'elle reçoit est restreint à celui de la formule.
 */
type Condition = (ctx: Context, scope: never) => boolean;

/**
 * Règle documentée. Les types de `formule` et de `condition` sont conservés
 * tels quels : `ctx.evalue` en infère le scope et la valeur, `ctx.applicable`
 * le scope large.
 */
export type RuleDef<
	F extends Formule = Formule,
	C extends Condition = Condition,
> = RuleMeta & {
	formule: F;
	condition?: C;
};

/** Règle privée : marquée `prive`, son argument est libre, sans condition. */
export type PrivateRuleDef<F extends Formule = Formule> = RuleDef<F> & {
	prive: true;
};

// Surcharge déclarée en premier : `prive: true` la sélectionne. Le type de
// la formule est conservé tel quel (argument requis, optionnel ou absent).
export function defineRule<F extends (ctx: Context, args?: any) => unknown>(
	def: RuleMeta & { prive: true; formule: F },
): PrivateRuleDef<F>;

export function defineRule<R>(
	def: RuleMeta & {
		condition?: (ctx: Context) => boolean;
		formule: (ctx: Context) => R;
	},
): RuleDef<(ctx: Context) => R, (ctx: Context) => boolean>;

// Règle scopée avec condition : la formule reçoit le scope que la condition
// garantit (`S`), `applicable` accepte le scope large (`W`).
export function defineRule<W extends Scope, S extends W, R>(
	def: RuleMeta & {
		condition: (ctx: Context, scope: W) => scope is S;
		formule: (ctx: Context, scope: S) => R;
	},
): RuleDef<(ctx: Context, scope: S) => R, (ctx: Context, scope: W) => boolean>;

// Règle scopée sans condition, ou avec une condition qui ne restreint pas le
// type du scope (ex. selon la situation) : même scope pour les deux.
export function defineRule<S extends Scope, R>(
	def: RuleMeta & {
		condition?: (ctx: Context, scope: S) => boolean;
		formule: (ctx: Context, scope: S) => R;
	},
): RuleDef<(ctx: Context, scope: S) => R, (ctx: Context, scope: S) => boolean>;

export function defineRule(def: RuleDef): RuleDef {
	return def;
}

/** Vrai pour une règle privée : ni clé de cache, ni journalisation. */
export function isPrivateRuleDef(def: RuleDef): def is PrivateRuleDef {
	return def.prive === true;
}

type GlobalRule<T> = (ctx: Context) => T;
type ScopedRule<T, S extends Scope> = (ctx: Context, scope: S) => T;

/** Règle de calcul, déclarée via `defineRule`. */
export type Rule<T, S extends Scope = Scope> = RuleDef<
	GlobalRule<T> | ScopedRule<T, S>
>;
