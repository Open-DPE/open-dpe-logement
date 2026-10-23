import { NonApplicable } from "../types/index.js";
import type { TableId, TableRow } from "./schemas.js";

const RANGE = ["eq", "gt", "gte", "lt", "lte"] as const;
type RangeOp = (typeof RANGE)[number];

/** Plage normalisée par `scripts/generate.mjs` (`foo/gte`, `foo/lt`… → `foo`). */
type Range = { readonly [K in RangeOp]?: number | null | undefined };

/**
 * Valeur de critère attendue pour une cellule (conditionnel distributif) :
 * - valeur simple (texte, nombre, booléen) : la même ;
 * - liste d'énumérations : un élément ;
 * - plage : un nombre.
 */
type QueryValueOf<C> = C extends string | number | boolean
	? C
	: C extends ReadonlyArray<infer E>
		? E
		: number;

export type QueryValue =
	string | number | boolean | null | NonApplicable | undefined;

/**
 * Critères d'une recherche dans la table `T`, dérivés de ses colonnes : une
 * colonne inconnue ou une valeur du mauvais type est une erreur de
 * compilation.
 *
 * - `undefined` (critère omis) : critère ignoré ;
 * - `null` / `NonApplicable` : seules les lignes dont la cellule est vide
 *   (plage : aucune borne renseignée) ;
 * - valeur : lignes dont la cellule vaut, contient ou encadre la valeur, et
 *   lignes dont la cellule est vide (joker).
 */
export type Query<T extends TableId> = {
	[K in keyof TableRow<T>]?:
		QueryValueOf<NonNullable<TableRow<T>[K]>> | NonApplicable | null;
};

function isRange(cell: unknown): cell is Range {
	return typeof cell === "object" && cell !== null && !Array.isArray(cell);
}

function compare(value: number, op: RangeOp, bound: number): boolean {
	switch (op) {
		case "eq":
			return value === bound;
		case "gt":
			return value > bound;
		case "gte":
			return value >= bound;
		case "lt":
			return value < bound;
		case "lte":
			return value <= bound;
	}
}

/** Cellule vide : `null`, ou plage sans aucune borne renseignée. */
function isEmpty(cell: unknown): boolean {
	if (cell === null || cell === undefined) return true;
	return isRange(cell) && RANGE.every((op) => (cell[op] ?? null) === null);
}

function matchesCell(cell: unknown, value: string | number | boolean): boolean {
	if (isRange(cell)) {
		if (typeof value !== "number") return false;
		return RANGE.every((op) => {
			const bound = cell[op];
			return bound === null || bound === undefined || compare(value, op, bound);
		});
	}
	return Array.isArray(cell) ? cell.includes(value) : cell === value;
}

/**
 * Retourne `true` si la ligne satisfait l'ensemble des critères :
 * - un critère omis (`undefined`) est ignoré ;
 * - un critère sans colonne correspondante dans la ligne est ignoré (les
 *   critères sont typés par table : ce cas ne survient qu'hors typage) ;
 * - une cellule vide (`null`, plage sans borne) satisfait toute valeur ;
 * - `null` / `NonApplicable` n'est satisfait que par une cellule vide.
 */
export function matches(row: object, query: object): boolean {
	const cells = row as Readonly<Record<string, unknown>>;
	for (const [key, value] of Object.entries(query) as Array<
		[string, QueryValue]
	>) {
		if (value === undefined || !(key in cells)) continue;

		const cell = cells[key];
		if (value === null || value === NonApplicable) {
			if (!isEmpty(cell)) return false;
			continue;
		}
		if (isEmpty(cell)) continue;
		if (!matchesCell(cell, value)) return false;
	}
	return true;
}
