import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchDPEAudit } from "../src/index.js";

/**
 * Données retournées par `fetchDPEAudit` : le XML brut, sans aucun
 * traitement (le parsing relève d'`ademe-parser`). La couche HTTP est testée
 * dans `api.test.ts`.
 */

const options = { client_id: "id", client_secret: "secret" };

function stubFetch(body: string | null, status: number) {
	vi.stubGlobal(
		"fetch",
		vi.fn().mockResolvedValue(new Response(body, { status })),
	);
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("fetchDPEAudit — succès", () => {
	it("retourne le corps XML tel quel", async () => {
		const xml =
			"<?xml version='1.0' encoding='UTF-8'?>\n<dpe>\n  <numero_dpe>2144E1049251N</numero_dpe>\n</dpe>";
		stubFetch(xml, 200);

		expect(await fetchDPEAudit("dpe", "2144E1049251N", options)).toEqual({
			success: true,
			data: xml,
		});
	});

	// Le client ne parse rien : un corps inexploitable reste un succès HTTP,
	// l'erreur sera remontée par `ademe-parser`.
	it.each([
		["corps vide", ""],
		["contenu non XML", "not xml at all"],
		["document tronqué", "<dpe"],
	])("%s : retourné tel quel", async (_, body) => {
		stubFetch(body, 200);

		expect(await fetchDPEAudit("dpe", "2144E1049251N", options)).toEqual({
			success: true,
			data: body,
		});
	});
});
