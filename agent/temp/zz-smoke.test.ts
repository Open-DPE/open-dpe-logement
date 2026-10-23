import { it, expect } from "vitest";
import { engine } from "../src/index.js";
import { loadFixtures } from "../../fixtures/src/index.js";

it("lecture de tables via le contexte", async () => {
	await engine.init();
	const [diagnostic] = await loadFixtures();
	const context = engine.contexte(diagnostic!) as unknown as { get: (r: string) => unknown };
	const zone = context.get("climat . zone climatique");
	const sollicitations = context.get("climat . sollicitations") as Record<string, unknown>;
	console.log("zone", zone, "| mois", Object.keys(sollicitations ?? {}).length);
	expect(zone).toBeTruthy();
});
