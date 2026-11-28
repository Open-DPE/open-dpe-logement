import { Redis } from "@upstash/redis";

/**
 * Journal des DPE rejetés (non conformes, incompatibles ou en erreur), pour
 * améliorer le taux de transformation du mapper : les numéros, publics, se
 * rechargent comme fixtures (`npm run rejets`).
 *
 * Seul le numéro est conservé, dans un ensemble Redis (sans doublon ni
 * expiration). Fichier préfixé `_` : module partagé, pas une route Vercel.
 */

/** Clé de l'ensemble Redis des numéros rejetés. */
export const CLE_REJETS = "ambassadeurs-renov:dpe:rejets";

/** Délai au-delà duquel la journalisation est abandonnée, en ms. */
const DELAI = 1_000;

/**
 * Client Redis, si la base est configurée. Variables posées par l'intégration
 * Upstash de Vercel, avec le préfixe `STORAGE_` choisi pour le projet
 * (`STORAGE_KV_REST_API_*`) ou sans préfixe (`KV_REST_API_*`), ou par Upstash
 * directement (`UPSTASH_REDIS_REST_*`). Une variable vide est ignorée.
 */
function client(): Redis | null {
	const env = process.env;
	const url =
		env.UPSTASH_REDIS_REST_URL ||
		env.STORAGE_KV_REST_API_URL ||
		env.KV_REST_API_URL;
	const token =
		env.UPSTASH_REDIS_REST_TOKEN ||
		env.STORAGE_KV_REST_API_TOKEN ||
		env.KV_REST_API_TOKEN;
	return url && token ? new Redis({ url, token }) : null;
}

/**
 * Ajoute le numéro au journal des rejets. Ne lève jamais d'erreur et ne
 * retarde pas la réponse au-delà de `DELAI` : une panne de la base ne doit pas
 * dégrader le service. Sans base configurée (développement), ne fait rien.
 */
export async function journaliseRejet(numero: string): Promise<void> {
	const redis = client();
	if (!redis) return;

	let minuteur: ReturnType<typeof setTimeout> | undefined;
	try {
		await Promise.race([
			redis.sadd(CLE_REJETS, numero.toUpperCase()),
			new Promise((_, reject) => {
				minuteur = setTimeout(() => reject(new Error("délai dépassé")), DELAI);
			}),
		]);
	} catch (error) {
		// Seul le nom de l'erreur : le message pourrait contenir le jeton
		console.error("Journal des rejets indisponible", error instanceof Error ? error.name : error);
	} finally {
		clearTimeout(minuteur);
	}
}
