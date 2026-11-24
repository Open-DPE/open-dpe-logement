// @ts-check

const API = "https://data.ademe.fr/data-fair/api/v1";

/** Plage de `_rand`, nombre aléatoire stocké avec chaque ligne de l'open data. */
export const RAND_RANGE = 1_000_000;

/** Nombre maximal de lignes par requête de l'API. */
const MAX_PAGE_SIZE = 10_000;

const TIMEOUT_MS = 30_000;

const DATASETS = {
	dpe: { id: "dpe03existant", field: "numero_dpe" },
	audit: { id: "audit-opendata", field: "n_audit" },
};

/**
 * @typedef {object} PoolRequest
 * @property {"dpe" | "audit"} type
 * @property {string | null} qs
 * @property {number} seed
 * @property {number} size Nombre de ressources attendues
 * @property {Set<string>} exclude Numéros à ignorer
 * @property {(url: string, init?: RequestInit) => Promise<Response>} [fetch]
 */

/**
 * Tire aléatoirement des numéros de DPE ou d'audit dans l'open data de l'ADEME.
 *
 * `_rand` étant stocké, `sort=_rand` seul retourne toujours les mêmes lignes : le
 * tirage débute à `seed`, puis reprend depuis le début de la plage si besoin.
 *
 * Un audit occupe une ligne par étape : son numéro n'est retenu qu'une fois.
 *
 * @param {PoolRequest} request
 * @returns {Promise<{ total: number, ids: string[] }>} `total` : lignes correspondant à `qs`
 */
export async function fetchPool({
	type,
	qs,
	seed,
	size,
	exclude,
	fetch = globalThis.fetch,
}) {
	const { id, field } = DATASETS[type];
	const endpoint = `${API}/datasets/${id}/lines`;
	const filter = qs === null ? {} : { qs };

	const { total } = await get(fetch, url(endpoint, { ...filter, size: "0" }));

	/** @type {Set<string>} */
	const ids = new Set();
	const page = {
		...filter,
		size: String(Math.min(size, MAX_PAGE_SIZE)),
		select: field,
		sort: "_rand",
	};
	const ranges = [{ _rand_gte: String(seed) }, { _rand_lt: String(seed) }];

	for (const range of ranges) {
		/** @type {string | undefined} */
		let next = url(endpoint, { ...page, ...range });
		while (next !== undefined && ids.size < size) {
			/** @type {Lines} */
			const lines = await get(fetch, next);
			for (const line of lines.results) {
				const numero = line[field];
				if (
					ids.size < size &&
					typeof numero === "string" &&
					// Le numéro devient un nom de fichier
					/^[A-Z0-9]+$/i.test(numero) &&
					!exclude.has(numero)
				)
					ids.add(numero);
			}
			next = lines.next;
			if (next !== undefined && !next.startsWith(`${API}/`))
				throw new Error("Open data ADEME : pagination inattendue");
		}
	}

	return { total, ids: [...ids] };
}

/**
 * @typedef {{ total: number, results: Record<string, unknown>[], next?: string }} Lines
 */

/**
 * @param {string} endpoint
 * @param {Record<string, string>} params
 */
const url = (endpoint, params) =>
	`${endpoint}?${new URLSearchParams(params).toString()}`;

/**
 * @param {(url: string, init?: RequestInit) => Promise<Response>} fetch
 * @param {string} url
 * @returns {Promise<Lines>}
 */
async function get(fetch, url) {
	const response = await fetch(url, {
		signal: AbortSignal.timeout(TIMEOUT_MS),
	});
	const body = await response.text();
	if (!response.ok)
		throw new Error(
			`Open data ADEME (HTTP ${response.status}) : ${body.slice(0, 500)}`,
		);
	return JSON.parse(body);
}
