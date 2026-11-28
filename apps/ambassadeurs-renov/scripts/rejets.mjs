/**
 * Export des DPE rejetés par `/api/dpe` (journal Redis, `api/_rejets.ts`) vers
 * les fixtures : affiche les commandes `npm run load` à lancer dans
 * `packages/ademe-fixtures` pour reproduire les rejets hors ligne.
 *
 * Usage : npm run rejets [-- --vider]
 *   --vider  supprime le journal après l'export
 *
 * Identifiants lus dans l'environnement ou le fichier `.env` de l'application :
 * UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN, ou ceux posés par
 * l'intégration Vercel : STORAGE_KV_REST_API_URL / STORAGE_KV_REST_API_TOKEN
 * (préfixe du projet), KV_REST_API_URL / KV_REST_API_TOKEN (sans préfixe).
 */
import { existsSync } from "node:fs";
import { Redis } from "@upstash/redis";

const CLE_REJETS = "ambassadeurs-renov:dpe:rejets";

/** Nombre de numéros par commande : l'URL du filtre open data reste courte. */
const LOT = 50;

if (existsSync(".env")) process.loadEnvFile?.(".env");

const env = process.env;
const url = env.UPSTASH_REDIS_REST_URL || env.STORAGE_KV_REST_API_URL || env.KV_REST_API_URL;
const token = env.UPSTASH_REDIS_REST_TOKEN || env.STORAGE_KV_REST_API_TOKEN || env.KV_REST_API_TOKEN;

if (!url || !token) {
	console.error("Base Redis non configurée : renseigner STORAGE_KV_REST_API_URL et STORAGE_KV_REST_API_TOKEN (ou UPSTASH_REDIS_REST_*).");
	process.exit(1);
}

const redis = new Redis({ url, token });
const numeros = (await redis.smembers(CLE_REJETS)).sort();

if (numeros.length === 0) {
	console.log("Aucun DPE rejeté.");
	process.exit(0);
}

console.log(`${numeros.length} DPE rejeté(s) :\n${numeros.join("\n")}\n`);
console.log("Commandes à lancer dans packages/ademe-fixtures :\n");
for (let i = 0; i < numeros.length; i += LOT) {
	const lot = numeros.slice(i, i + LOT);
	console.log(`npm run load -- --size=${lot.length} --qs="numero_dpe:(${lot.join(" OR ")})"`);
}

if (process.argv.includes("--vider")) {
	await redis.del(CLE_REJETS);
	console.log("\nJournal vidé.");
}
