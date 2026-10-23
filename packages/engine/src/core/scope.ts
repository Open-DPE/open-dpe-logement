/**
 * Prédicats de typage des scopes composites (`{ systeme, generateur,
 * installation, emetteur }`) : ils restreignent le type d'un membre pour
 * appeler une règle qui n'est applicable qu'à une variante.
 *
 * ```ts
 * if (narrow(scope, "generateur", estChaudiere)) ctx.get("…", scope);
 * if (requires(scope, "emetteur")) ctx.get("…", scope);
 * ```
 */

/** Vrai si le membre `key` satisfait le guard : son type est restreint. */
export function narrow<S extends object, K extends keyof S, T extends S[K]>(
	scope: S,
	key: K,
	guard: (value: S[K]) => value is T,
): scope is S & { [P in K]: T } {
	return guard(scope[key]);
}

/** Vrai si le membre `key` est défini (ni `null`, ni `undefined`). */
export function requires<S extends object, K extends keyof S>(
	scope: S,
	key: K,
): scope is S & { [P in K]: NonNullable<S[K]> } {
	return scope[key] !== null && scope[key] !== undefined;
}
