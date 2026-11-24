import { describe, expect, it } from "vitest";
import { fetchPool } from "../scripts/opendata.mjs";

type Row = { id: string; rand: number };

/**
 * Serveur data-fair simulé : tri par `_rand`, bornes `_rand_gte`/`_rand_lt` et
 * pagination par `next`, comme l'API réelle.
 */
function server(rows: Row[], field = "numero_dpe", pageSize = Infinity) {
	const urls: URL[] = [];
	const fetch = async (input: string | URL | Request) => {
		const url = new URL(String(input));
		urls.push(url);
		const param = (name: string) => url.searchParams.get(name);
		const matches = rows
			.filter((row) => row.rand >= Number(param("_rand_gte") ?? 0))
			.filter((row) => row.rand < Number(param("_rand_lt") ?? Infinity))
			.sort((a, b) => a.rand - b.rand);
		const size = Math.min(Number(param("size")), pageSize);
		const start = Number(param("after") ?? 0);
		const results = matches
			.slice(start, start + size)
			.map((row) => ({ [field]: row.id }));
		const body: Record<string, unknown> = { total: matches.length, results };
		if (size > 0 && start + size < matches.length) {
			const next = new URL(url);
			// L'API réelle pagine avec l'identifiant interne du jeu, pas son slug.
			next.pathname = "/data-fair/api/v1/datasets/meg-83tjwtg8dyz4vv7h1dqe/lines";
			next.searchParams.set("after", String(start + size));
			body["next"] = next.href;
		}
		return new Response(JSON.stringify(body), { status: 200 });
	};
	return { fetch, urls };
}

const rows = (n: number): Row[] =>
	Array.from({ length: n }, (_, i) => ({ id: `DPE${i}`, rand: i * 10 }));

const base = {
	type: "dpe" as const,
	qs: null,
	seed: 0,
	size: 3,
	exclude: new Set<string>(),
};

describe("fetchPool", () => {
	it("retourne le nombre de ressources demandé, dans l'ordre aléatoire", async () => {
		const { fetch } = server(rows(10));
		const pool = await fetchPool({ ...base, fetch });
		expect(pool.ids).toEqual(["DPE0", "DPE1", "DPE2"]);
	});

	it("retourne le total de lignes correspondantes", async () => {
		const { fetch } = server(rows(10));
		expect((await fetchPool({ ...base, seed: 50, fetch })).total).toBe(10);
	});

	it("démarre le tirage à la graine", async () => {
		const { fetch } = server(rows(10));
		const pool = await fetchPool({ ...base, seed: 50, fetch });
		expect(pool.ids).toEqual(["DPE5", "DPE6", "DPE7"]);
	});

	it("reprend depuis le début lorsque la fin est atteinte", async () => {
		const { fetch } = server(rows(10));
		const pool = await fetchPool({ ...base, seed: 85, fetch });
		expect(pool.ids).toEqual(["DPE9", "DPE0", "DPE1"]);
	});

	it("suit la pagination", async () => {
		const { fetch } = server(rows(10), "numero_dpe", 2);
		const pool = await fetchPool({ ...base, size: 5, fetch });
		expect(pool.ids).toEqual(["DPE0", "DPE1", "DPE2", "DPE3", "DPE4"]);
	});

	it("exclut les fixtures présentes et les remplace", async () => {
		const { fetch } = server(rows(10));
		const exclude = new Set(["DPE0", "DPE2"]);
		const pool = await fetchPool({ ...base, exclude, fetch });
		expect(pool.ids).toEqual(["DPE1", "DPE3", "DPE4"]);
	});

	it("retourne un pool incomplet lorsque les ressources manquent", async () => {
		const { fetch } = server(rows(2));
		const pool = await fetchPool({ ...base, seed: 5, fetch });
		expect(pool.ids).toEqual(["DPE1", "DPE0"]);
	});

	it("retourne un audit une seule fois, quel que soit son nombre d'étapes", async () => {
		const { fetch, urls } = server(
			["A1", "A1", "A2", "A1", "A3"].map((id, i) => ({ id, rand: i })),
			"n_audit",
		);
		const pool = await fetchPool({ ...base, type: "audit", fetch });
		expect(pool.ids).toEqual(["A1", "A2", "A3"]);
		expect(urls[0]?.pathname).toContain("/datasets/audit-opendata/");
	});

	it("transmet qs tel quel et interroge le jeu DPE existant", async () => {
		const { fetch, urls } = server(rows(3));
		const qs = 'type_batiment:"maison" AND version_dpe:(2.6 OR 2.5)';
		await fetchPool({ ...base, qs, fetch });
		expect(urls.every((url) => url.searchParams.get("qs") === qs)).toBe(true);
		expect(urls[0]?.pathname).toContain("/datasets/dpe03existant/");
	});

	it("n'envoie pas de paramètre qs sans filtre", async () => {
		const { fetch, urls } = server(rows(3));
		await fetchPool({ ...base, fetch });
		expect(urls.some((url) => url.searchParams.has("qs"))).toBe(false);
	});

	// L'identifiant devient un nom de fichier.
	it("ignore un identifiant qui n'est pas alphanumérique", async () => {
		const { fetch } = server([
			{ id: "../evil", rand: 0 },
			{ id: "DPE1", rand: 1 },
		]);
		expect((await fetchPool({ ...base, fetch })).ids).toEqual(["DPE1"]);
	});

	it("ne suit pas une pagination vers un autre hôte", async () => {
		const fetch = async () =>
			new Response(
				JSON.stringify({
					total: 1,
					results: [],
					next: "https://example.org/lines",
				}),
			);
		await expect(fetchPool({ ...base, fetch })).rejects.toThrow("pagination");
	});

	it("relaie le message de l'API lorsque qs est invalide", async () => {
		const fetch = async () =>
			new Response(JSON.stringify("le champ x n'existe pas"), { status: 400 });
		await expect(fetchPool({ ...base, fetch })).rejects.toThrow(
			"le champ x n'existe pas",
		);
	});
});
