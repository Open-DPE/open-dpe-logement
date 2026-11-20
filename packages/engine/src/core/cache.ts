import type { Scope } from "../rules/rule.js";

/**
 * Identifiants attribués aux objets sans `id` (repli : identité de l'objet).
 * WeakMap : n'empêche pas la libération des objets en fin de calcul.
 */
const anonymous = new WeakMap<object, string>();
let counter = 0;

function identify(value: unknown): string {
	if (value === null || value === undefined) return "null";
	if (typeof value !== "object") return String(value);
	if ("id" in value && typeof value.id === "string") return value.id;

	let id = anonymous.get(value);
	if (!id) {
		id = `#${++counter}`;
		anonymous.set(value, id);
	}
	return id;
}

/**
 * Clé d'un scope, stable d'un appel à l'autre :
 * - entité (`{ id }`) → son id ;
 * - scope composite construit à la volée (`{ systeme, generateur, installation }`)
 *   → couple clé/id de chaque membre, trié. Deux scopes composites distincts
 *   (objets différents) portant les mêmes entités partagent ainsi le cache.
 */
export function scopeKey(scope?: Scope): string | null {
	if (scope === undefined) return null;
	const id = scope["id"];
	if (typeof id === "string") return id;
	return Object.keys(scope)
		.sort()
		.map((key) => `${key}=${identify(scope[key])}`)
		.join(",");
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
