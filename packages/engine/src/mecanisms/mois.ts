import { type NonApplicable, type ParMois, Mois } from "../rules/common.js";
import { estApplicable } from "./condition.js";

export function pourChaqueMois<T>(fn: (mois: Mois) => T): Record<Mois, T> {
	const result = {} as Record<Mois, T>;
	for (const mois of Object.values(Mois)) result[mois] = fn(mois);
	return result;
}

export function sommeDeChaqueMois(...values: ParMois<number>[]): number {
	return values.reduce(
		(acc: number, v: ParMois<number>) =>
			acc + Object.values(v).reduce((a, b) => a + b, 0),
		0,
	);
}

export function sommePourChaqueMois(
	...values: (ParMois<number> | NonApplicable)[]
): ParMois<number> {
	const applicables = values.filter((v) => estApplicable(v));
	const result: ParMois<number> = {} as ParMois<number>;
	for (const mois of Object.values(Mois)) {
		result[mois] = applicables.reduce((acc, v) => acc + v[mois], 0);
	}
	return result;
}
