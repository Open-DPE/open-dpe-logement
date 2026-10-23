import type { TableId, TableRow, Tables } from "./schemas.js";
import { matches, type Query } from "./query.js";

/**
 * Accès en lecture aux tables de valeurs forfaitaires
 */
export interface TableRepository {
	/**
	 * Table complète
	 */
	get<T extends TableId>(table: T): ReadonlyArray<TableRow<T>>;

	/**
	 * Lignes satisfaisant les critères, dans l'ordre de la table d'origine.
	 */
	search<T extends TableId>(table: T, query: Query<T>): Array<TableRow<T>>;
}

export function createTableRepository(tables: Tables): TableRepository {
	return {
		get: (table) => tables[table],

		search(table, query) {
			return tables[table].filter((row) => matches(row, query));
		},
	};
}
