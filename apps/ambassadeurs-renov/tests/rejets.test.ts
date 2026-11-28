import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Client Upstash simulé : aucune base réelle pendant les tests
const redis = vi.hoisted(() => ({ sadd: vi.fn() }));
vi.mock("@upstash/redis", () => ({
	Redis: vi.fn(function () {
		return redis;
	}),
}));

const { CLE_REJETS, journaliseRejet } = await import("../api/_rejets");

beforeEach(() => {
	redis.sadd.mockReset();
	vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
	vi.useRealTimers();
});

const configurer = () => {
	vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://exemple.upstash.io");
	vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "jeton");
};

describe("journaliseRejet", () => {
	it("ne fait rien sans base configurée", async () => {
		vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
		vi.stubEnv("STORAGE_KV_REST_API_URL", "");
		vi.stubEnv("KV_REST_API_URL", "");
		await journaliseRejet("2330E3002772M");
		expect(redis.sadd).not.toHaveBeenCalled();
	});

	it("lit les variables préfixées STORAGE_ de l'intégration Vercel", async () => {
		vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
		vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
		vi.stubEnv("STORAGE_KV_REST_API_URL", "https://exemple.upstash.io");
		vi.stubEnv("STORAGE_KV_REST_API_TOKEN", "jeton");
		redis.sadd.mockResolvedValue(1);
		await journaliseRejet("2330E3002772M");
		expect(redis.sadd).toHaveBeenCalledWith(CLE_REJETS, "2330E3002772M");
	});

	it("ajoute le numéro, en majuscules, à l'ensemble des rejets", async () => {
		configurer();
		redis.sadd.mockResolvedValue(1);
		await journaliseRejet("2330e3002772m");
		expect(redis.sadd).toHaveBeenCalledWith(CLE_REJETS, "2330E3002772M");
	});

	it("ne lève pas d'erreur si la base est en panne", async () => {
		configurer();
		redis.sadd.mockRejectedValue(new Error("jeton invalide : secret"));
		await expect(journaliseRejet("2330E3002772M")).resolves.toBeUndefined();
		// Seul le nom de l'erreur est journalisé, jamais son message
		expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("secret");
	});

	it("abandonne au-delà d'une seconde", async () => {
		configurer();
		vi.useFakeTimers();
		redis.sadd.mockReturnValue(new Promise(() => {}));
		const journal = journaliseRejet("2330E3002772M");
		await vi.advanceTimersByTimeAsync(1_000);
		await expect(journal).resolves.toBeUndefined();
	});
});
