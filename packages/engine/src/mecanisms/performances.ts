import { Usage, Energie } from "@open-dpe-logement/schemas/common";
import type { Totalise, Performance, ParEnergie } from "../types.js";

export function createPerformances(
	fn: (args: { usage: Usage; energie: Energie }) => number,
): Performance {
	const result = { total: 0 } as Performance;
	for (const usage of Object.values(Usage)) {
		result[usage] = { total: 0 } as Totalise<ParEnergie<number>>;
		for (const energie of Object.values(Energie)) {
			result[usage][energie] = fn({
				usage,
				energie,
			});
			result[usage].total += result[usage][energie];
		}
		result.total += result[usage].total;
	}
	return result;
}

export function mergePerformances(...values: Performance[]): Performance {
	const result = { total: 0 } as Performance;
	for (const usage of Object.values(Usage)) {
		result[usage] = { total: 0 } as Totalise<ParEnergie<number>>;
		for (const energie of Object.values(Energie)) {
			result[usage][energie] = values.reduce(
				(acc, val) => acc + (val[usage]?.[energie] || 0),
				0,
			);
			result[usage].total += result[usage][energie];
		}
		result.total += result[usage].total;
	}
	return result;
}
