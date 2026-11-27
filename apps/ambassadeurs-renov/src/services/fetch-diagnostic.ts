import {
	type Diagnostic,
	ValidationError,
	parseDiagnostic,
} from "@open-dpe-logement/client";

/**
 * Erreur de récupération d'un diagnostic. `message` est destiné à
 * l'utilisateur.
 */
export class DiagnosticError extends Error {
	override readonly name = "DiagnosticError";

	constructor(
		/** Code d'erreur de `/api/dpe`, ou `network_error` / `invalid_response`. */
		public readonly code: string,
		message: string,
	) {
		super(message);
	}
}

const INDISPONIBLE =
	"Impossible de contacter le service de l'ADEME. Réessayez dans quelques instants.";

const MESSAGES: Record<string, string> = {
	invalid_numero: "Le numéro de DPE n'est pas valide.",
	not_found: "Le DPE n'a pas été trouvé dans la base de données de l'ADEME.",
	ademe_validation_error:
		"Ce DPE n'est pas pris en charge : version non supportée ou données non conformes.",
	validation_error:
		"Les données de ce DPE sont incomplètes ou incompatibles avec la méthode de calcul.",
	quota_exceeded:
		"Le service de l'ADEME est momentanément saturé. Réessayez plus tard.",
	rate_limited:
		"Trop de recherches en peu de temps. Patientez une minute avant de réessayer.",
	upstream_error: INDISPONIBLE,
	timeout: INDISPONIBLE,
	network_error: INDISPONIBLE,
	invalid_response: "Réponse inattendue du serveur.",
	unexpected_error: "Une erreur est survenue lors de la récupération du DPE.",
};

const erreur = (code: string): DiagnosticError =>
	new DiagnosticError(code, MESSAGES[code] ?? MESSAGES.unexpected_error!);

/**
 * Cache de session, indexé par numéro de DPE : un diagnostic n'est récupéré
 * qu'une fois par session. La promesse est mise en cache pour que des appels
 * concurrents partagent la même requête ; elle en est retirée en cas d'échec.
 * Le cache HTTP (CDN, service worker) prend le relais entre les sessions.
 */
const cache = new Map<string, Promise<Diagnostic>>();

/**
 * Récupère un DPE via `/api/dpe`, au format d'échange, et le valide.
 * Lève une `DiagnosticError`.
 */
export function fetchDiagnostic(numero: string): Promise<Diagnostic> {
	const cached = cache.get(numero);
	if (cached) return cached;

	const promise = request(numero);
	cache.set(numero, promise);
	promise.catch(() => cache.delete(numero));
	return promise;
}

async function request(numero: string): Promise<Diagnostic> {
	let response: Response;

	try {
		response = await fetch(`/api/dpe?numero=${encodeURIComponent(numero)}`, {
			signal: AbortSignal.timeout(20_000),
		});
	} catch (error) {
		throw erreur(
			error instanceof DOMException && error.name === "TimeoutError"
				? "timeout"
				: "network_error",
		);
	}

	// Limite de débit du pare-feu Vercel (WAF) : son corps n'est pas documenté.
	// `/api/dpe` ne renvoie jamais lui-même de 429 (quota ADEME : 503).
	if (response.status === 429) throw erreur("rate_limited");

	// Une réponse non JSON signifie que `/api/dpe` n'a pas été servi par la
	// fonction serverless (fallback SPA, déploiement mal configuré).
	if (!response.headers.get("content-type")?.includes("application/json")) {
		throw erreur("invalid_response");
	}

	const body: unknown = await response.json().catch(() => undefined);

	if (!response.ok) {
		const code =
			body && typeof body === "object" && "code" in body
				? String(body.code)
				: "unexpected_error";
		throw erreur(code);
	}

	try {
		return parseDiagnostic(body);
	} catch (error) {
		if (error instanceof ValidationError) {
			console.error("Diagnostic non valide", error.issues);
			throw erreur("validation_error");
		}
		throw error;
	}
}
