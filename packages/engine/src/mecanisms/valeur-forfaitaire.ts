import { type Context } from "../core.js";

import type {
	Query,
	TableId,
	TableRow,
	TableRowKey,
	TableRowValue,
} from "../tables/index.js";

import type { ParMois } from "../rules/common.js";

import { pourChaqueMois } from "./mois.js";
import { ValeurForfaitaireError } from "../errors.js";

export function valeursForfaitaires<T extends TableId>(props: {
	ctx: Context;
	table: T;
	criteres: Query<T>;
}): [TableRow<T>, ...TableRow<T>[]];

export function valeursForfaitaires<
	T extends TableId,
	K extends TableRowKey<T>,
>(props: {
	ctx: Context;
	table: T;
	criteres: Query<T>;
	valeur: K;
}): [TableRowValue<T, K>, ...TableRowValue<T, K>[]];

export function valeursForfaitaires<
	T extends TableId,
	K extends TableRowKey<T>,
>(props: {
	ctx: Context;
	table: T;
	criteres: Query<T>;
	valeur?: K;
}): [TableRowValue<T, K>, ...TableRowValue<T, K>[]];

export function valeursForfaitaires<
	T extends TableId,
	K extends TableRowKey<T>,
>(props: {
	ctx: Context;
	table: T;
	criteres: Query<T>;
	valeur?: K;
}):
	| [TableRow<T>, ...TableRow<T>[]]
	| [TableRowValue<T, K>, ...TableRowValue<T, K>[]] {
	const { ctx, table, criteres, valeur } = props;
	const matches = ctx.tableRepository.search(table, criteres);
	const result = valeur ? matches.map((match) => match[valeur]) : matches;
	if (result.length === 0) throw new ValeurForfaitaireError(criteres);
	return result as
		| [TableRow<T>, ...TableRow<T>[]]
		| [TableRowValue<T, K>, ...TableRowValue<T, K>[]];
}

export function valeurForfaitaire<T extends TableId>(props: {
	ctx: Context;
	table: T;
	criteres: Query<T>;
}): TableRow<T>;

export function valeurForfaitaire<
	T extends TableId,
	K extends TableRowKey<T>,
>(props: {
	ctx: Context;
	table: T;
	criteres: Query<T>;
	valeur: K;
}): TableRowValue<T, K>;

export function valeurForfaitaire<
	T extends TableId,
	K extends TableRowKey<T>,
>(props: {
	ctx: Context;
	table: T;
	criteres: Query<T>;
	valeur?: K;
}): TableRowValue<T, K>;

export function valeurForfaitaire<
	T extends TableId,
	K extends TableRowKey<T>,
>(props: {
	ctx: Context;
	table: T;
	criteres: Query<T>;
	valeur?: K;
}): TableRow<T> | TableRowValue<T, K> {
	return valeursForfaitaires(props)[0];
}

export function valeurForfaitaireParMois<T extends TableId>(props: {
	ctx: Context;
	table: T;
	criteres: Query<T>;
}): ParMois<TableRow<T>>;

export function valeurForfaitaireParMois<
	T extends TableId,
	K extends TableRowKey<T>,
>(props: {
	ctx: Context;
	table: T;
	criteres: Query<T>;
	valeur: K;
}): ParMois<TableRowValue<T, K>>;

export function valeurForfaitaireParMois<
	T extends TableId,
	K extends TableRowKey<T>,
>(props: {
	ctx: Context;
	table: T;
	criteres: Query<T>;
	valeur?: K;
}): ParMois<TableRow<T>> | ParMois<TableRowValue<T, K>> {
	const matches = valeursForfaitaires(props);
	return pourChaqueMois((m) => {
		const match = matches.find((row) => "mois" in row && row.mois === m);
		if (!match) throw new ValeurForfaitaireError(props.criteres);
		return match;
	});
}
