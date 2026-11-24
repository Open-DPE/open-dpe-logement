// @ts-check
import { HttpError } from "@open-dpe-logement/ademe-client";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

/**
 * Quotas de l'API ADEME : 100 requêtes par seconde, 1 000 par minute, 10 000 par
 * jour. Les fenêtres sont allongées pour absorber la variation de latence entre
 * l'envoi et la réception d'une requête.
 */
export const RATE_LIMITS = [
	{ max: 100, windowMs: 1_100 },
	{ max: 1_000, windowMs: 61_000 },
];
export const MAX_REQUESTS_PER_DAY = 10_000;

/** Attentes avant chaque relance d'une même ressource (ms). */
const RETRY_DELAYS_MS = [1_000, 5_000, 30_000];

/** Échecs consécutifs au-delà desquels l'API est considérée indisponible. */
const MAX_CONSECUTIVE_FAILURES = 5;

/**
 * @typedef {object} DownloadRequest
 * @property {string[]} ids Ressources à télécharger, réserve comprise
 * @property {number} size Nombre de fixtures à créer
 * @property {string} directory
 * @property {(id: string) => Promise<string>} fetchXML
 * @property {() => Promise<void>} acquire Limiteur de débit
 * @property {(ms: number) => Promise<unknown>} [sleep]
 * @property {number} [concurrency]
 * @property {number} [maxRequests]
 * @property {(created: number) => void} [onProgress]
 */

/**
 * @typedef {object} DownloadReport
 * @property {number} created
 * @property {string[]} notFound
 * @property {{ id: string, reason: string }[]} failed
 * @property {string | null} stopped Motif d'un arrêt prématuré
 */

/**
 * Télécharge `size` ressources. Une ressource introuvable ou en échec est
 * remplacée par la suivante de `ids`. Les fichiers créés sont conservés en cas
 * d'arrêt prématuré.
 *
 * @param {DownloadRequest} request
 * @returns {Promise<DownloadReport>}
 */
export async function downloadFixtures({
	ids,
	size,
	directory,
	fetchXML,
	acquire,
	sleep = (ms) => wait(ms),
	concurrency = 10,
	maxRequests = MAX_REQUESTS_PER_DAY,
	onProgress = () => {},
}) {
	/** @type {DownloadReport} */
	const report = { created: 0, notFound: [], failed: [], stopped: null };
	const queue = [...ids];
	let pending = 0;
	let requests = 0;
	let consecutiveFailures = 0;

	await mkdir(directory, { recursive: true });

	/**
	 * Télécharge une ressource, relances comprises.
	 *
	 * @param {string} id
	 * @returns {Promise<string | null>} `null` : arrêt en cours de téléchargement
	 */
	async function download(id) {
		for (let attempt = 0; ; attempt++) {
			await acquire();
			if (report.stopped !== null) return null;
			if (requests >= maxRequests) {
				report.stopped = `budget de ${maxRequests} requêtes atteint`;
				return null;
			}
			requests++;
			try {
				return await fetchXML(id);
			} catch (error) {
				const delay = RETRY_DELAYS_MS[attempt];
				if (!isTransient(error) || delay === undefined) throw error;
				await sleep(delay);
			}
		}
	}

	/** @param {string} id */
	async function process(id) {
		let xml;
		try {
			xml = await download(id);
		} catch (error) {
			return handleError(id, error);
		}
		if (xml === null) return;

		consecutiveFailures = 0;
		if (!xml.includes(id)) {
			report.failed.push({ id, reason: "contenu inattendu" });
			return;
		}
		await write(join(directory, `${id}.xml`), xml);
		onProgress(++report.created);
	}

	/**
	 * @param {string} id
	 * @param {unknown} error
	 */
	function handleError(id, error) {
		if (error instanceof HttpError) {
			if (error.code === 404) {
				consecutiveFailures = 0;
				report.notFound.push(id);
				return;
			}
			if (error.code === 401 || error.code === 403)
				report.stopped ??= `identifiants refusés (HTTP ${error.code})`;
		} else if (!isTransient(error)) {
			report.stopped ??= "erreur inattendue";
			throw error;
		}

		report.failed.push({ id, reason: describe(error) });
		if (++consecutiveFailures >= MAX_CONSECUTIVE_FAILURES)
			report.stopped ??= `${consecutiveFailures} échecs consécutifs : API indisponible, quota atteint ou identifiants invalides`;
	}

	async function worker() {
		while (report.stopped === null && report.created + pending < size) {
			const id = queue.shift();
			if (id === undefined) return;
			pending++;
			try {
				await process(id);
			} finally {
				pending--;
			}
		}
	}

	await Promise.all(Array.from({ length: concurrency }, worker));
	return report;
}

/**
 * Erreur susceptible de disparaître à la relance. `TypeError` et `SyntaxError`
 * couvrent les erreurs réseau et les réponses de passerelle non documentées
 * (cf. README d'`ademe-client`), dont le statut HTTP n'est pas disponible.
 *
 * @param {unknown} error
 */
function isTransient(error) {
	if (error instanceof HttpError) return error.code === 429 || error.code >= 500;
	return (
		error instanceof TypeError ||
		error instanceof SyntaxError ||
		(error instanceof DOMException && error.name === "TimeoutError")
	);
}

/**
 * Le message d'une erreur native n'est pas repris : il peut contenir les
 * identifiants (cf. README d'`ademe-client`).
 *
 * @param {unknown} error
 */
function describe(error) {
	if (error instanceof HttpError)
		return `HTTP ${error.code} : ${error.message}`;
	return error instanceof Error ? error.name : "erreur inconnue";
}

/**
 * Écriture atomique : une interruption ne laisse pas de fixture tronquée.
 *
 * @param {string} file
 * @param {string} content
 */
async function write(file, content) {
	const partial = `${file}.part`;
	await writeFile(partial, content, "utf-8");
	await rename(partial, file);
}
