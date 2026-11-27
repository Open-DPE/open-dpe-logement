import { describe, expect, it } from "vitest";
import { domains, registry } from "../src/rules/index.js";

describe("registry", () => {
	it("aucune règle n'est déclarée dans deux domaines", () => {
		const owners = new Map<string, string[]>();
		for (const [domain, rules] of Object.entries(domains)) {
			for (const rule of Object.keys(rules)) {
				owners.set(rule, [...(owners.get(rule) ?? []), domain]);
			}
		}
		const collisions = [...owners].filter(([, list]) => list.length > 1);
		expect(collisions).toEqual([]);
	});

	it("le registre contient exactement les règles de tous les domaines", () => {
		const expected = Object.values(domains).flatMap((rules) =>
			Object.keys(rules),
		);
		expect(Object.keys(registry).sort()).toEqual([...new Set(expected)].sort());
	});

	it("chaque règle porte un titre", () => {
		const anonymes = Object.entries(registry)
			.filter(([, rule]) => !rule.titre)
			.map(([key]) => key);
		expect(anonymes).toEqual([]);
	});
});
