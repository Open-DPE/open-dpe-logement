import { isScopeError } from "@open-dpe-logement/utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PackageError, fetchXML } from "../src/index.js";

/**
 * Couche HTTP de `fetchXML` : requête émise, interprétation des réponses
 * d'erreur de l'API et erreurs de transport. `fetchXML` ne lève jamais :
 * toute erreur est retournée sous forme de `Failure` (`PackageError`).
 */

const options = { client_id: "id", client_secret: "secret" };

function stubFetch(body: string | null, status: number) {
	const fetchMock = vi.fn().mockResolvedValue(new Response(body, { status }));
	vi.stubGlobal("fetch", fetchMock);
	return fetchMock;
}

/** Erreur du Result en échec. */
async function failure(
	overrides: Partial<typeof options & { timeoutMs: number }> = {},
): Promise<PackageError> {
	const result = await fetchXML("dpe", "2144E1049251N", {
		...options,
		...overrides,
	});
	if (result.success) expect.fail("succès inattendu");
	expect(result.error).toBeInstanceOf(PackageError);
	expect(isScopeError(result.error)).toBe(true);
	return result.error as PackageError;
}

/** `fetch` qui ne résout qu'à l'annulation de sa requête (serveur muet). */
function hangingPromise(init: RequestInit) {
	return new Promise<never>((_, reject) => {
		init.signal?.addEventListener("abort", () => reject(init.signal?.reason));
	});
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("requête", () => {
	it("transmet client_id et client_secret en headers", async () => {
		const fetchMock = stubFetch("<dpe/>", 200);

		await fetchXML("dpe", "X", {
			client_id: "my-id",
			client_secret: "my-secret",
		});

		const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
		const headers = init.headers as Record<string, string>;
		expect(headers["client_id"]).toBe("my-id");
		expect(headers["client_secret"]).toBe("my-secret");
	});

	it.each(["dpe", "audit"] as const)(
		"%s : type dans le chemin, identifiant encodé",
		async (type) => {
			const fetchMock = stubFetch("<dpe/>", 200);

			await fetchXML(type, "AB/12 34", options);

			const [url] = fetchMock.mock.calls[0] as [string];
			expect(url).toBe(
				`https://api-externe.ademe.fr/api/v1/pub/${type}/AB%2F12%2034/xml`,
			);
		},
	);
});

describe("réponse d'erreur de l'API → PackageError", () => {
	it.each([
		[400, "HTTP_BAD_REQUEST"],
		[401, "HTTP_UNAUTHORIZED"],
		[403, "HTTP_UNAUTHORIZED"],
		[404, "HTTP_NOT_FOUND"],
		[429, "HTTP_TOO_MANY_REQUESTS"],
		[500, "HTTP_SERVER_ERROR"],
		[502, "HTTP_SERVER_ERROR"],
		[503, "HTTP_SERVER_ERROR"],
		[418, "HTTP_ERROR"],
		[302, "HTTP_ERROR"],
	])("statut %i → %s", async (status, code) => {
		stubFetch(null, status);

		const error = await failure();
		expect(error.code).toBe(code);
		expect(error.status).toBe(status);
	});

	it("erreur documentée : raison et message ADEME conservés", async () => {
		stubFetch(
			JSON.stringify({
				errorDetails: {
					code: 401,
					reason: "Unauthorized",
					message: "Invalid client",
				},
			}),
			401,
		);

		const error = await failure();
		expect(error).toMatchObject({
			code: "HTTP_UNAUTHORIZED",
			status: 401,
			reason: "Unauthorized",
			message: "Invalid client",
		});
	});

	it("corps JSON sans errorDetails : statut HTTP, raison inconnue", async () => {
		stubFetch(JSON.stringify({}), 503);

		const error = await failure();
		expect(error).toMatchObject({ status: 503, reason: null });
		expect(error.message).not.toBe("");
	});

	it.each([
		["vide (404)", null, 404],
		["non JSON (passerelle 502)", "<html>502 Bad Gateway</html>", 502],
	])("corps %s : statut HTTP conservé", async (_, body, status) => {
		stubFetch(body, status);

		const error = await failure();
		expect(error.status).toBe(status);
		expect(error.message).not.toBe("");
	});

	it("corps non JSON trop long : message tronqué", async () => {
		stubFetch("x".repeat(2000), 502);

		const error = await failure();
		expect(error.message).toHaveLength(503);
		expect(error.message.endsWith("...")).toBe(true);
	});
});

describe("erreurs de transport → PackageError", () => {
	it("erreur réseau → HTTP_NETWORK_ERROR, erreur d'origine en cause", async () => {
		const cause = new TypeError("fetch failed");
		vi.stubGlobal("fetch", vi.fn().mockRejectedValue(cause));

		const error = await failure();
		expect(error.code).toBe("HTTP_NETWORK_ERROR");
		expect(error.status).toBeNull();
		expect(error.cause).toBe(cause);
	});

	it("délai dépassé (options.timeoutMs) → HTTP_TIMEOUT", async () => {
		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockImplementation((_url: string, init: RequestInit) =>
					hangingPromise(init),
				),
		);

		const error = await failure({ timeoutMs: 10 });
		expect(error.code).toBe("HTTP_TIMEOUT");
		expect(error.status).toBeNull();
		expect(error.message).toMatch(/10 ?ms/);
	});

	it("délai dépassé pendant la lecture du corps → HTTP_TIMEOUT", async () => {
		// En-têtes reçus, corps jamais terminé : le délai doit aussi couvrir la lecture.
		vi.stubGlobal(
			"fetch",
			vi.fn().mockImplementation(async (_url: string, init: RequestInit) => {
				const response = new Response("<dpe/>", { status: 200 });
				vi.spyOn(response, "text").mockImplementation(() =>
					hangingPromise(init),
				);
				return response;
			}),
		);

		const error = await failure({ timeoutMs: 10 });
		expect(error.code).toBe("HTTP_TIMEOUT");
	});

	it("erreur pendant la lecture du corps → HTTP_NETWORK_ERROR", async () => {
		const cause = new TypeError("terminated");
		vi.stubGlobal(
			"fetch",
			vi.fn().mockImplementation(async () => {
				const response = new Response("<dpe/>", { status: 200 });
				vi.spyOn(response, "text").mockRejectedValue(cause);
				return response;
			}),
		);

		const error = await failure();
		expect(error.code).toBe("HTTP_NETWORK_ERROR");
		expect(error.cause).toBe(cause);
	});
});
