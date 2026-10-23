import { NonApplicable } from "../rules/common.js";

export function estApplicable<T>(r: T): r is Exclude<T, NonApplicable> {
	return r !== NonApplicable;
}

export function toutesCesConditions(...conditions: boolean[]): boolean {
	return conditions.every(Boolean);
}

export function uneDeCesConditions(...conditions: boolean[]): boolean {
	return conditions.some(Boolean);
}
