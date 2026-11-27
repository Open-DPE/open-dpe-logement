import {
	Energie,
	Usage,
	UsageElectricite,
} from "@open-dpe-logement/schemas/common";
import { describe, expect, it } from "vitest";
import type { Context } from "../../src/context.js";
import { createPerformances } from "../../src/mecanisms/index.js";
import { registry } from "../../src/rules/index.js";

const PARAMS = {
	usage: Usage.chauffage,
	usage_enr: UsageElectricite.chauffage,
	cef: 100,
};

/** Évalue `cep` pour des consommations d'énergie finale données. */
function evalueCep(energie: Energie, cef: Partial<Record<Energie, number>>) {
	const get = () =>
		createPerformances(({ usage, energie }) =>
			usage === PARAMS.usage ? (cef[energie] ?? 0) : 0,
		);
	return registry.cep.formule({ evalue: get } as unknown as Context, {
		...PARAMS,
		energie,
	});
}

describe("cep", () => {
	it("applique le facteur de l'électricité", () => {
		const cep = evalueCep(Energie.electricite, { electricite: 100 });
		expect(cep[PARAMS.usage][Energie.electricite]).toBeCloseTo(190, 10);
		expect(cep.total).toBeCloseTo(190, 10);
	});

	it("ne compte pas l'électricité renouvelable autoconsommée", () => {
		const cep = evalueCep(Energie.electricite, {
			electricite: 60,
			electricite_renouvelable: 40,
		});
		expect(cep[PARAMS.usage][Energie.electricite_renouvelable]).toBe(0);
		expect(cep.total).toBeCloseTo(114, 10);
	});

	it.each(
		Object.values(Energie).filter(
			(energie) =>
				energie !== Energie.electricite &&
				energie !== Energie.electricite_renouvelable,
		),
	)("retient l'énergie finale : %s", (energie) => {
		expect(evalueCep(energie, { [energie]: 100 }).total).toBe(100);
	});
});
