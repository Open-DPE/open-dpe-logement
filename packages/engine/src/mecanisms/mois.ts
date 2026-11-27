import { Mois } from "@open-dpe-logement/schemas/common";
import { type ParMois } from "../types.js";

export function createParMois<T>(fn: (mois: Mois) => T): ParMois<T> {
	const result = {} as ParMois<T>;
	for (const mois of Object.values(Mois)) result[mois] = fn(mois);
	return result;
}

export function mergeParMois(...values: ParMois<number>[]): ParMois<number> {
	return createParMois((m) => values.reduce((acc, v) => acc + v[m], 0));
}
