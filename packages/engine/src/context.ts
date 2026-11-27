import { diagnostic } from "@open-dpe-logement/schemas";
import { type Scenario } from "@open-dpe-logement/schemas/common";
import { type Registry } from "./rules/index.js";

/** Formule d'une règle. */
type FormuleOf<R> = R extends { formule: infer F } ? F : never;

/** Condition d'applicabilité d'une règle, si elle en déclare une. */
type ConditionOf<R> = R extends { condition?: infer C }
	? NonNullable<C>
	: never;

/**
 * Arguments de `evalue` après la clé : ceux de la formule sans le contexte.
 * `[]` (globale), `[scope]` (scopée), `[args]` ou `[args?]` (privée).
 */
export type ScopeArgs<R> =
	FormuleOf<R> extends (ctx: never, ...args: infer A) => unknown ? A : [];

export type ValueOf<R> =
	FormuleOf<R> extends (...args: never[]) => infer V ? V : never;

/** Scope de la formule : celui qu'`applicable` garantit. */
type FormuleScope<R> = ScopeArgs<R> extends [infer S] ? S : never;

/** Scope large d'une règle scopée : celui que sa condition accepte. */
type ConditionScope<R> =
	ConditionOf<R> extends (ctx: never, scope: infer W) => boolean
		? ScopeArgs<R> extends [unknown]
			? W
			: never
		: never;

/**
 * Simulation d'une situation pour un scénario, créée par `createContext`.
 * C'est aussi le contexte passé aux formules des règles.
 *
 * @TODO: getters pour accéder aux scopes spécifiques des règles ?
 */
export type Context = {
	readonly annee: number;
	readonly scenario: Scenario;
	readonly situation: diagnostic.Diagnostic;

	/**
	 * Exécution d'une règle. Lève une erreur si la règle n'est pas applicable
	 * (`applicable`) : vérifier l'applicabilité avant d'évaluer.
	 */
	evalue<K extends keyof Registry>(
		rule: K,
		...args: ScopeArgs<Registry[K]>
	): ValueOf<Registry[K]>;

	/**
	 * Applicabilité d'une règle scopée à un scope : vrai si la règle ne
	 * déclare pas de condition. Restreint le scope à celui de la formule.
	 */
	applicable<K extends keyof Registry>(
		rule: K,
		scope: ConditionScope<Registry[K]>,
	): scope is ConditionScope<Registry[K]> & FormuleScope<Registry[K]>;

	/** Applicabilité d'une règle globale. */
	applicable<K extends keyof Registry>(rule: K): boolean;

	/**
	 * Journal des valeurs calculées, indexées par `règle` ou `règle [scope]`.
	 */
	log(): ReadonlyMap<string, unknown>;
};
