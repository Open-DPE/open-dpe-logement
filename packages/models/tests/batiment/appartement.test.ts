import { describe, expect, it } from "vitest";
import { Appartement } from "../../src/batiment/appartement/types.js";
import { APPARTEMENT } from "./appartement.fixtures.js";

describe("Fixtures valides", () => {
	it("fixture valide", () => {
		expect(Appartement.safeParse(APPARTEMENT).success).toBe(true);
	});
});
