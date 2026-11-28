import { AdemeValidationError, HttpError, ValidationError } from "@open-dpe-logement/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import handler from "../api/dpe";

/** Erreur Zod minimale, source des ValidationError. */
const zodError = (path: string, message: string) =>
	new z.ZodError([{ code: "custom", path: [path], message, input: undefined }]);

// API de l'observatoire simulée : seules `fetchDPE` et `mapDPE` sont remplacées
const client = vi.hoisted(() => ({ fetchDPE: vi.fn(), mapDPE: vi.fn() }));
// Journal des rejets simulé : aucune base Redis pendant les tests
const rejets = vi.hoisted(() => ({ journaliseRejet: vi.fn(async () => {}) }));
vi.mock("../api/_rejets", () => rejets);

vi.mock("@open-dpe-logement/client", async (importOriginal) => ({
	...(await importOriginal<typeof import("@open-dpe-logement/client")>()),
	fetchDPE: client.fetchDPE,
	mapDPE: client.mapDPE,
	serializeDiagnostic: (value: unknown) => value,
}));

/** Réponse Vercel minimale, qui enregistre statut, en-têtes et corps. */
function reponse() {
	const res = {
		statut: 0,
		entetes: {} as Record<string, string>,
		corps: undefined as unknown,
		status(code: number) {
			res.statut = code;
			return res;
		},
		setHeader(name: string, value: string) {
			res.entetes[name] = value;
		},
		json(body: unknown) {
			res.corps = body;
		},
	};
	return res;
}

const appel = async (numero?: string) => {
	const res = reponse();
	await handler({ query: { numero } }, res);
	return res;
};

beforeEach(() => {
	vi.stubEnv("ADEME_API_CLIENT_ID", "id");
	vi.stubEnv("ADEME_API_CLIENT_SECRET", "secret");
	client.fetchDPE.mockReset();
	client.mapDPE.mockReset();
	rejets.journaliseRejet.mockClear();
	vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
});

describe("/api/dpe", () => {
	it("renvoie le diagnostic, en cache CDN", async () => {
		client.fetchDPE.mockResolvedValue({});
		client.mapDPE.mockReturnValue({ reference: "2330e3002772m" });

		const res = await appel("2330E3002772M");

		expect(res.statut).toBe(200);
		expect(res.corps).toEqual({ reference: "2330e3002772m" });
		expect(res.entetes["Cache-Control"]).toContain("s-maxage");
	});

	it.each([undefined, "", "abc", "2330E3002772M0", "../../etc"])(
		"rejette le numéro « %s » sans appeler l'ADEME",
		async (numero) => {
			const res = await appel(numero);
			expect(res.statut).toBe(400);
			expect(res.corps).toEqual({ code: "invalid_numero" });
			expect(client.fetchDPE).not.toHaveBeenCalled();
		},
	);

	it.each([
		["introuvable", new HttpError(404, "Not found"), 404, "not_found"],
		["quota atteint", new HttpError(429, "Too many"), 503, "quota_exceeded"],
		["autre erreur ADEME", new HttpError(401, "Unauthorized"), 502, "upstream_error"],
		["délai dépassé", new DOMException("timeout", "TimeoutError"), 504, "timeout"],
		["erreur réseau", new TypeError("fetch failed secret"), 500, "unexpected_error"],
	])("%s → %i", async (_, erreur, statut, code) => {
		client.fetchDPE.mockRejectedValue(erreur);
		const res = await appel("2330E3002772M");
		expect(res.statut).toBe(statut);
		expect(res.corps).toEqual({ code });
	});

	it("DPE non conforme ou incompatible → 422, avec les issues", async () => {
		client.fetchDPE.mockRejectedValue(new AdemeValidationError(zodError("enum_version_id", "v1")));
		const ademe = await appel("2330E3002772M");
		expect(ademe.statut).toBe(422);
		expect(ademe.corps).toMatchObject({ code: "ademe_validation_error" });

		client.fetchDPE.mockResolvedValue({});
		client.mapDPE.mockImplementation(() => {
			throw new ValidationError(zodError("batiment", "invalide"));
		});
		const schema = await appel("2330E3002772M");
		expect(schema.statut).toBe(422);
		expect(schema.corps).toMatchObject({ code: "validation_error" });
	});

	it("ne renvoie jamais le message d'une erreur native (identifiants possibles)", async () => {
		client.fetchDPE.mockRejectedValue(new TypeError("Invalid header value: secret"));
		const res = await appel("2330E3002772M");
		expect(JSON.stringify(res.corps)).not.toContain("secret");
	});

	it("serveur sans identifiants → 500, sans appeler l'ADEME", async () => {
		vi.stubEnv("ADEME_API_CLIENT_ID", "");
		const res = await appel("2330E3002772M");
		expect(res.statut).toBe(500);
		expect(client.fetchDPE).not.toHaveBeenCalled();
	});

	describe("journal des rejets", () => {
		it("journalise le numéro d'un DPE non conforme, incompatible ou en erreur de conversion", async () => {
			client.fetchDPE.mockRejectedValue(new AdemeValidationError(zodError("enum_version_id", "v1")));
			await appel("2330E3002772M");

			client.fetchDPE.mockResolvedValue({});
			client.mapDPE.mockImplementation(() => {
				throw new ValidationError(zodError("batiment", "invalide"));
			});
			await appel("2330E3002772M");

			client.mapDPE.mockImplementation(() => {
				throw new TypeError("mapper");
			});
			await appel("2330E3002772M");

			expect(rejets.journaliseRejet).toHaveBeenCalledTimes(3);
			expect(rejets.journaliseRejet).toHaveBeenCalledWith("2330E3002772M");
		});

		it.each([
			["succès", () => {
				client.fetchDPE.mockResolvedValue({});
				client.mapDPE.mockReturnValue({});
			}],
			["introuvable", () => client.fetchDPE.mockRejectedValue(new HttpError(404, "Not found"))],
			["quota ADEME", () => client.fetchDPE.mockRejectedValue(new HttpError(429, "Too many"))],
			["panne réseau avant conversion", () => client.fetchDPE.mockRejectedValue(new TypeError("fetch failed"))],
		])("ne journalise pas : %s", async (_, preparer) => {
			preparer();
			await appel("2330E3002772M");
			expect(rejets.journaliseRejet).not.toHaveBeenCalled();
		});
	});
});
