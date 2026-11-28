import {
	AdemeValidationError,
	HttpError,
	ValidationError,
	fetchDPE,
	mapDPE,
	serializeDiagnostic,
} from "@open-dpe-logement/client";
import { journaliseRejet } from "./_rejets.js";

/**
 * Endpoint serverless (Vercel) : récupère un DPE auprès de l'observatoire
 * DPE-Audit (ADEME) et le renvoie converti au format d'échange
 * (`DiagnosticDto`), à valider côté navigateur par `parseDiagnostic`.
 *
 * Contrat d'erreur (corps `{ code, issues? }`) :
 *
 * | Statut | `code`                   | Cas                                         |
 * | ------ | ------------------------ | ------------------------------------------- |
 * | 400    | `invalid_numero`         | Numéro absent ou mal formé                  |
 * | 404    | `not_found`              | DPE introuvable                             |
 * | 422    | `ademe_validation_error` | DPE non conforme ou version non supportée   |
 * | 422    | `validation_error`       | DPE incompatible avec le schéma Open DPE    |
 * | 502    | `upstream_error`         | Autre erreur de l'API ADEME                 |
 * | 503    | `quota_exceeded`         | Quota de l'API ADEME atteint                |
 * | 504    | `timeout`                | Délai dépassé                               |
 * | 500    | `unexpected_error`       | Erreur inattendue ou serveur mal configuré  |
 *
 * Le message des erreurs natives n'est jamais relayé : il peut contenir les
 * identifiants de l'API.
 *
 * Les rejets utiles au mapper (422 et 500 inattendue) sont journalisés : seul
 * le numéro du DPE est conservé (`_rejets.ts`, `npm run rejets`).
 *
 * Cette fonction ne renvoie jamais de 429 : ce statut est réservé à la limite
 * de débit du pare-feu Vercel (WAF), configurée hors du code (voir README).
 *
 * @see https://vercel.com/docs/functions — signature Node par défaut (req/res)
 */

type VercelRequest = {
	query: Record<string, string | string[] | undefined>;
};

type VercelResponse = {
	status(code: number): VercelResponse;
	setHeader(name: string, value: string): unknown;
	json(body: unknown): void;
};

/** Numéro de DPE : 13 caractères alphanumériques (ex. `2233E1234567A`). */
const NUMERO = /^[A-Za-z0-9]{13}$/;

/**
 * Cache partagé (CDN) : un DPE publié ne change pas, et le quota journalier
 * de l'API ADEME (10 000 requêtes) est commun à tous les utilisateurs.
 */
const CACHE_SUCCES = "public, s-maxage=86400, stale-while-revalidate=604800";
const CACHE_COURT = "public, s-maxage=3600";
const SANS_CACHE = "no-store";

export default async function handler(req: VercelRequest, res: VercelResponse) {
	const raw = req.query.numero;
	const numero = (Array.isArray(raw) ? raw[0] : raw)?.trim();

	if (!numero || !NUMERO.test(numero)) {
		res.setHeader("Cache-Control", SANS_CACHE);
		res.status(400).json({ code: "invalid_numero" });
		return;
	}

	const client_id = process.env.ADEME_API_CLIENT_ID;
	const client_secret = process.env.ADEME_API_CLIENT_SECRET;

	if (!client_id || !client_secret) {
		console.error(
			"ADEME_API_CLIENT_ID / ADEME_API_CLIENT_SECRET manquant(s) côté serveur.",
		);
		res.setHeader("Cache-Control", SANS_CACHE);
		res.status(500).json({ code: "unexpected_error" });
		return;
	}

	// Étape atteinte : seule une erreur de conversion intéresse le mapper
	let conversion = false;

	try {
		const dpe = await fetchDPE(numero, { client_id, client_secret });
		conversion = true;
		const body = serializeDiagnostic(mapDPE(dpe));
		res.setHeader("Cache-Control", CACHE_SUCCES);
		res.status(200).json(body);
	} catch (error) {
		if (error instanceof HttpError && error.code === 404) {
			res.setHeader("Cache-Control", CACHE_COURT);
			res.status(404).json({ code: "not_found" });
			return;
		}

		// Donnée incompatible : cache court, pour qu'un correctif du mapper
		// ou des schémas s'applique rapidement.
		if (error instanceof AdemeValidationError) {
			await journaliseRejet(numero);
			res.setHeader("Cache-Control", CACHE_COURT);
			res.status(422).json({
				code: "ademe_validation_error",
				issues: error.issues,
			});
			return;
		}

		if (error instanceof ValidationError) {
			await journaliseRejet(numero);
			res.setHeader("Cache-Control", CACHE_COURT);
			res.status(422).json({ code: "validation_error", issues: error.issues });
			return;
		}

		res.setHeader("Cache-Control", SANS_CACHE);

		if (error instanceof HttpError) {
			console.error("Erreur API ADEME", error.code);
			res
				.status(error.code === 429 ? 503 : 502)
				.json({ code: error.code === 429 ? "quota_exceeded" : "upstream_error" });
			return;
		}

		if (error instanceof DOMException && error.name === "TimeoutError") {
			res.status(504).json({ code: "timeout" });
			return;
		}

		// Erreur native : son message peut contenir les identifiants.
		if (conversion) await journaliseRejet(numero);
		console.error("Erreur inattendue", error instanceof Error ? error.name : error);
		res.status(500).json({ code: "unexpected_error" });
	}
}
