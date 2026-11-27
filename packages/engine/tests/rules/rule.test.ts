import { describe, expect, expectTypeOf, it } from "vitest";
import type { Context } from "../../src/context.js";
import { defineRule } from "../../src/rules/rule.js";

type Installation =
	| { reference: string; type: "naturelle" }
	| { reference: string; type: "mecanique"; puissance: number };
type Mecanique = Extract<Installation, { type: "mecanique" }>;

const isMecanique = (scope: Installation): scope is Mecanique =>
	scope.type === "mecanique";

describe("defineRule", () => {
	it("conserve formule et condition", () => {
		const rule = defineRule({
			titre: "Puissance",
			condition: (_ctx: Context, scope: Installation) => isMecanique(scope),
			formule: (_ctx: Context, scope: Mecanique) => scope.puissance,
		});
		const mecanique: Mecanique = {
			reference: "a",
			type: "mecanique",
			puissance: 3,
		};
		expect(rule.formule({} as Context, mecanique)).toBe(3);
		expect(
			rule.condition?.({} as Context, { reference: "b", type: "naturelle" }),
		).toBe(false);

		// La condition accepte le scope large, la formule le scope restreint.
		expectTypeOf(rule.formule).parameter(1).toEqualTypeOf<Mecanique>();
		expectTypeOf(rule.condition).toEqualTypeOf<
			((ctx: Context, scope: Installation) => boolean) | undefined
		>();
	});

	it("accepte une condition globale", () => {
		const rule = defineRule({
			titre: "Dépensier",
			condition: (ctx: Context) => ctx.scenario === "depensier",
			formule: () => true,
		});
		expect(rule.condition?.({ scenario: "depensier" } as Context)).toBe(true);
	});
});
