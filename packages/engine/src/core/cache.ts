import type { Scope } from "../rules/rule.js";

/**
 * Identifiants attribués aux objets, par identité.
 * WeakMap : n'empêche pas la libération des objets en fin de calcul.
 */
const identifiants = new WeakMap<object, string>();
let compteur = 0;

function identify(value: object): string {
	let id = identifiants.get(value);
	if (!id) {
		id = `#${++compteur}`;
		identifiants.set(value, id);
	}
	return id;
}

/** Clés des scopes déjà rencontrés : les entités sont immuables. */
const keys = new WeakMap<Scope, string>();

/**
 * Clé d'un scope : sa clé (`_key`) ou sa référence (`reference`), complétée de
 * l'identité de ses membres objets, triés par nom.
 *
 * - La référence seule ne suffit pas : elle n'est unique qu'au sein de sa
 *   collection (une baie et un mur, les systèmes de deux installations...).
 * - L'identité du scope ne suffit pas : un scope composite est construit à la
 *   volée (`{ ...masque, baie }`). Deux scopes distincts portant les mêmes
 *   entités partagent ainsi le cache.
 */
export function scopeKey(scope?: Scope): string | null {
	if (scope === undefined) return null;

	const cached = keys.get(scope);
	if (cached !== undefined) return cached;

	const base = scope["_key"] ?? scope["reference"];
	if (base === undefined)
		throw new Error(
			"[Cache] Scope sans référence (`reference`) ni clé (`_key`)",
		);

	const membres = Object.entries(scope)
		.filter(
			(entry): entry is [string, object] =>
				typeof entry[1] === "object" && entry[1] !== null,
		)
		.map(([name, value]) => `${name}=${identify(value)}`)
		.sort();

	const key = [String(base), ...membres].join(",");
	keys.set(scope, key);
	return key;
}

/** Clé de cache : `règle` ou `règle [scope]`. */
export function cacheKey(rule: string, scope?: Scope): string {
	const key = scopeKey(scope);
	return key === null ? rule : `${rule} [${key}]`;
}

export class Cache {
	private readonly store = new Map<string, unknown>();

	has(key: string): boolean {
		return this.store.has(key);
	}

	get<T>(key: string): T {
		if (!this.store.has(key)) {
			throw new Error(`[Cache] Clé non résolue : "${key}"`);
		}
		return this.store.get(key) as T;
	}

	set<T>(key: string, value: T): T {
		this.store.set(key, value);
		return value;
	}

	all(): ReadonlyMap<string, unknown> {
		return this.store;
	}
}
