import { Mois } from "@open-dpe-logement/schemas/common";
import {
	type NonApplicable,
	type ParMois,
	type Totalise,
	isApplicable,
} from "../types.js";
import { totalise } from "./totalise.js";

export function createParMois<T>(fn: (mois: Mois) => T): ParMois<T> {
	const result = {} as ParMois<T>;
	for (const mois of Object.values(Mois)) result[mois] = fn(mois);
	return result;
}

export function mergeParMois(
	...values: (ParMois<number> | NonApplicable)[]
): ParMois<number> {
	return createParMois((m) =>
		values.filter((v) => isApplicable(v)).reduce((acc, v) => acc + v[m], 0),
	);
}

/**
 * @deprecated Use createParMois instead.
 */
export function pourChaqueMois<T>(fn: (mois: Mois) => T): ParMois<T> {
	const result = {} as ParMois<T>;
	for (const mois of Object.values(Mois)) result[mois] = fn(mois);
	return result;
}

/**
 * @deprecated Use mergeParMois instead.
 */
export function fusionneParMois(
	...values: (ParMois<number> | NonApplicable)[]
): Totalise<ParMois<number>> {
	const applicables = values.filter((v) => isApplicable(v));
	return totalise(
		pourChaqueMois((mois) => applicables.reduce((acc, v) => acc + v[mois], 0)),
	);
}
