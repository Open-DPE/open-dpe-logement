import type { Totalise } from "../types.js";

export function totalise<K extends string>(
	values: Record<K, number>,
): Totalise<Record<K, number>> {
	const total = (Object.values(values) as number[]).reduce((a, b) => a + b, 0);
	return { ...values, total };
}
