import { serializeDiagnostic } from "@open-dpe-logement/client";
import { loadFixtures } from "@open-dpe-logement/fixtures";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { DiagnosticError, fetchDiagnostic } from "@/services/fetch-diagnostic";

let dto: unknown;

beforeAll(async () => {
	const [fixture] = await loadFixtures({ size: 1 });
	dto = JSON.parse(JSON.stringify(serializeDiagnostic(fixture!.diagnostic)));
}, 60_000);

afterEach(() => vi.unstubAllGlobals());

const json = (status: number, body: unknown) =>
	new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

// Le cache de session étant global au module, chaque test utilise son numéro.
describe("fetchDiagnostic", () => {
	it("valide le DTO reçu et le met en cache pour la session", async () => {
		const fetch = vi.fn(async () => json(200, dto));
		vi.stubGlobal("fetch", fetch);

		const diagnostic = await fetchDiagnostic("0000E0000001A");
		await fetchDiagnostic("0000E0000001A");

		expect(diagnostic.batiment).toBeDefined();
		expect(fetch).toHaveBeenCalledTimes(1);
	});

	it.each([
		[404, "not_found"],
		[422, "ademe_validation_error"],
		[503, "quota_exceeded"],
		[500, "unexpected_error"],
	])("traduit une erreur %i en DiagnosticError « %s »", async (status, code) => {
		vi.stubGlobal("fetch", vi.fn(async () => json(status, { code })));

		const erreur = await fetchDiagnostic(`0000E00000${status}B`).catch((e) => e);

		expect(erreur).toBeInstanceOf(DiagnosticError);
		expect(erreur.code).toBe(code);
		expect(erreur.message).not.toBe("");
	});

	it("traduit le refus du pare-feu (429, corps non documenté)", async () => {
		vi.stubGlobal("fetch", vi.fn(async () => new Response("Too Many Requests", { status: 429 })));
		await expect(fetchDiagnostic("0000E0000005F")).rejects.toMatchObject({ code: "rate_limited" });
	});

	it("signale une réponse qui n'est pas du JSON (fallback SPA)", async () => {
		vi.stubGlobal("fetch", vi.fn(async () => new Response("<html></html>", { status: 200 })));
		await expect(fetchDiagnostic("0000E0000002C")).rejects.toMatchObject({ code: "invalid_response" });
	});

	it("signale une erreur réseau, sans la mettre en cache", async () => {
		const fetch = vi.fn(async () => {
			throw new TypeError("Failed to fetch");
		});
		vi.stubGlobal("fetch", fetch);

		await expect(fetchDiagnostic("0000E0000003D")).rejects.toMatchObject({ code: "network_error" });
		await expect(fetchDiagnostic("0000E0000003D")).rejects.toMatchObject({ code: "network_error" });
		expect(fetch).toHaveBeenCalledTimes(2);
	});

	it("rejette un DTO non conforme", async () => {
		vi.stubGlobal("fetch", vi.fn(async () => json(200, { reference: "x" })));
		await expect(fetchDiagnostic("0000E0000004E")).rejects.toMatchObject({ code: "validation_error" });
	});
});
