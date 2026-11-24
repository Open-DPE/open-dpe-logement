import { createServer, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as api from "../src/index.js";
import { HttpError, fetchXML } from "../src/index.js";

/**
 * Couche HTTP de `fetchXML` : requête émise, réponses d'erreur de l'API
 * (`HttpError`) et erreurs sans réponse HTTP, levées telles quelles.
 */

const options = { client_id: "id", client_secret: "secret" };

const nativeFetch = globalThis.fetch;
const servers: Server[] = [];

function stubFetch(body: string | null, status: number) {
	const fetchMock = vi.fn().mockResolvedValue(new Response(body, { status }));
	vi.stubGlobal("fetch", fetchMock);
	return fetchMock;
}

/** Démarre un serveur HTTP local, arrêté en fin de test. */
async function listen(listener: RequestListener): Promise<string> {
	const server = createServer(listener);
	servers.push(server);
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	const { port } = server.address() as AddressInfo;
	return `http://127.0.0.1:${port}/`;
}

/** Redirige les requêtes de `fetchXML` vers un serveur HTTP local. */
async function serve(listener: RequestListener) {
	const origin = await listen(listener);
	vi.stubGlobal("fetch", (_url: string, init: RequestInit) =>
		nativeFetch(origin, init),
	);
}

/** Erreur levée par `fetchXML`. */
async function failure(
	overrides: Partial<typeof options & { timeoutMs: number }> = {},
): Promise<unknown> {
	return fetchXML({
		type: "dpe",
		id: "2144E1049251N",
		options: { ...options, ...overrides },
	}).then(
		() => expect.fail("succès inattendu"),
		(error: unknown) => error,
	);
}

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
	for (const server of servers.splice(0)) {
		server.closeAllConnections();
		server.close();
	}
});

describe("API publique", () => {
	it("exports du package", () => {
		expect(Object.keys(api).sort()).toEqual(["HttpError", "fetchXML"]);
	});

	it("HttpError est une Error portant le statut et le message", () => {
		const error = new HttpError(404, "DPE introuvable");

		expect(error).toBeInstanceOf(Error);
		expect(error).toMatchObject({
			name: "HttpError",
			code: 404,
			message: "DPE introuvable",
		});
	});
});

describe("requête", () => {
	it.each([
		["dpe", "https://api-externe.ademe.fr/api/v1/pub/dpe/AB%2F12%2034/xml"],
		[
			"audit",
			"https://api-externe.ademe.fr/api/v1/pub/audits/AB%2F12%2034/xml",
		],
	] as const)("%s : route de l'API, identifiant encodé", async (type, url) => {
		const fetchMock = stubFetch("<dpe/>", 200);

		await fetchXML({ type, id: "AB/12 34", options });

		expect(fetchMock).toHaveBeenCalledExactlyOnceWith(url, expect.anything());
	});

	it("transmet client_id et client_secret en headers", async () => {
		const fetchMock = stubFetch("<dpe/>", 200);

		await fetchXML({
			type: "dpe",
			id: "X",
			options: { client_id: "my-id", client_secret: "my-secret" },
		});

		const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
		const headers = init.headers as Record<string, string>;
		expect(headers["client_id"]).toBe("my-id");
		expect(headers["client_secret"]).toBe("my-secret");
	});
});

describe("délai", () => {
	it.each([
		["par défaut", {}, 5000],
		["options.timeoutMs", { timeoutMs: 250 }, 250],
	])("%s", async (_, overrides, expected) => {
		const timeout = vi.spyOn(AbortSignal, "timeout");
		stubFetch("<dpe/>", 200);

		await fetchXML({
			type: "dpe",
			id: "X",
			options: { ...options, ...overrides },
		});

		expect(timeout).toHaveBeenCalledExactlyOnceWith(expected);
	});
});

describe("redirection", () => {
	/** Redirige vers un autre hôte et retourne les requêtes qu'il reçoit. */
	async function redirect(status: number) {
		const received: unknown[] = [];
		const target = await listen((request, response) => {
			received.push(request.headers["client_secret"]);
			response.end("<dpe/>");
		});
		await serve((_, response) => {
			response.writeHead(status, { location: target });
			response.end();
		});
		return received;
	}

	// `fetch` suit les redirections par défaut et ne retire que `Authorization`
	// en changeant d'origine : `client_id` et `client_secret` fuiteraient.
	it.each([301, 302, 303, 307, 308])(
		"%i : identifiants non transmis à un autre hôte",
		async (status) => {
			const received = await redirect(status);

			await failure();
			expect(received).toEqual([]);
		},
	);

	it("302 : traitée comme une réponse en échec", async () => {
		await redirect(302);

		expect(await failure()).toBeInstanceOf(SyntaxError);
	});
});

describe("erreur documentée par l'API → HttpError", () => {
	it.each([400, 401, 403, 404, 429, 500, 503])(
		"statut %i : code et message ADEME conservés",
		async (status) => {
			stubFetch(
				JSON.stringify({
					success: false,
					errorDetails: {
						code: status,
						reason: "Raison",
						message: "Message ADEME",
					},
				}),
				status,
			);

			const error = await failure();
			expect(error).toBeInstanceOf(HttpError);
			expect(error).toMatchObject({
				name: "HttpError",
				code: status,
				message: "Message ADEME",
			});
		},
	);
});

// Seul le format d'erreur documenté par l'ADEME est pris en charge : une autre
// réponse (passerelle...) lève l'erreur native de lecture du corps.
describe("erreur hors format documenté → erreur native", () => {
	it.each<[string, number, string | null]>([
		["sans corps", 204, null],
		["vide", 404, ""],
		["HTML (passerelle)", 502, "<html>502 Bad Gateway</html>"],
	])("corps %s (%i) → SyntaxError", async (_, status, body) => {
		stubFetch(body, status);

		expect(await failure()).toBeInstanceOf(SyntaxError);
	});

	it.each([
		["sans errorDetails", "{}"],
		["null", "null"],
	])("JSON %s → TypeError", async (_, body) => {
		stubFetch(body, 503);

		expect(await failure()).toBeInstanceOf(TypeError);
	});
});

describe("sans réponse HTTP → erreur native", () => {
	it("erreur réseau : erreur de fetch levée telle quelle", async () => {
		const error = new TypeError("fetch failed", {
			cause: new Error("ENOTFOUND"),
		});
		vi.stubGlobal("fetch", vi.fn().mockRejectedValue(error));

		expect(await failure()).toBe(error);
	});

	it("connexion coupée pendant la lecture du corps → TypeError", async () => {
		await serve((_, response) => {
			response.writeHead(200, { "content-length": "100" });
			response.write("<dpe", () => response.destroy());
		});

		expect(await failure()).toBeInstanceOf(TypeError);
	});

	it("en-tête invalide → TypeError", async () => {
		expect(await failure({ client_id: "a\nb" })).toBeInstanceOf(TypeError);
	});

	it.each<[string, RequestListener]>([
		["avant les en-têtes", () => {}],
		[
			"pendant la lecture du corps",
			(_, response) => {
				response.writeHead(200);
				response.write("<dpe");
			},
		],
		[
			"pendant la lecture d'un corps d'erreur",
			(_, response) => {
				response.writeHead(503);
				response.write("{");
			},
		],
	])("délai dépassé %s → TimeoutError", async (_, listener) => {
		await serve(listener);

		const error = await failure({ timeoutMs: 100 });
		expect(error).not.toBeInstanceOf(HttpError);
		expect(error).toMatchObject({ name: "TimeoutError" });
	});
});
