import { describe, expect, expectTypeOf, it } from "vitest";
import { narrow, requires } from "../../src/core/scope.js";

type Chaudiere = { id: string; type: "chaudiere"; rpn: number };
type Pac = { id: string; type: "pac"; scop: number };
type Generateur = Chaudiere | Pac;
type Scope = { generateur: Generateur; emetteur: { id: string } | null };

const estChaudiere = (value: Generateur): value is Chaudiere =>
	value.type === "chaudiere";

const CHAUDIERE: Chaudiere = { id: "g1", type: "chaudiere", rpn: 0.9 };
const PAC: Pac = { id: "g2", type: "pac", scop: 3 };

describe("narrow", () => {
	it("vrai si le membre satisfait le guard, et restreint son type", () => {
		const scope: Scope = { generateur: CHAUDIERE, emetteur: null };
		expect(narrow(scope, "generateur", estChaudiere)).toBe(true);
		if (narrow(scope, "generateur", estChaudiere)) {
			expectTypeOf(scope.generateur).toEqualTypeOf<Chaudiere>();
		}
	});

	it("faux sinon", () => {
		const scope: Scope = { generateur: PAC, emetteur: null };
		expect(narrow(scope, "generateur", estChaudiere)).toBe(false);
	});
});

describe("requires", () => {
	it("vrai si le membre est défini, et retire null de son type", () => {
		const scope: Scope = { generateur: PAC, emetteur: { id: "e1" } };
		expect(requires(scope, "emetteur")).toBe(true);
		if (requires(scope, "emetteur")) {
			expectTypeOf(scope.emetteur).toEqualTypeOf<{ id: string }>();
		}
	});

	it("faux si le membre est null", () => {
		const scope: Scope = { generateur: PAC, emetteur: null };
		expect(requires(scope, "emetteur")).toBe(false);
	});
});
