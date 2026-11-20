/**
 * Métadonnées d'une table.
 */
export type TableMeta = {
	titre: string;
	note?: string;
	reference: { texte: string; section?: string };
};

/**
 * Requête d'une table : paramètres nommés, déjà résolus par la règle.
 */
export type TableQuery = Record<string, unknown>;

type Get = (q: never) => unknown;

/**
 * Table documentée. `get` retourne une ou plusieurs valeurs forfaitaires
 */
export type TableDef<F extends Get = Get> = TableMeta & {
	get: F;
};

export function defineTable<Q extends TableQuery, R>(
	def: TableMeta & { get: (q: Q) => R },
): TableDef<(q: Q) => R> {
	return def;
}

/** Requête attendue par une table. */
export type QueryOf<T extends TableDef> = Parameters<T["get"]>[0];

/** Valeur retournée par une table. */
export type ResultOf<T extends TableDef> = ReturnType<T["get"]>;
