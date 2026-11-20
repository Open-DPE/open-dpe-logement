import {
	buildFailure,
	buildSuccess,
	type Result,
} from "@open-dpe-logement/utils";
import { ErrorCode, PackageError } from "./errors.js";

export * from "./errors.js";

export type Options = {
	client_id: string;
	client_secret: string;
	timeoutMs?: number;
};

/** Délai par défaut d'une requête (ms). */
const DEFAULT_TIMEOUT_MS = 5000;

/** Nombre de caractères conservés d'un corps d'erreur non JSON. */
const BODY_PREVIEW_LENGTH = 500;

/**
 * Récupère le XML brut d'un DPE ou d'un Audit, sans aucun traitement (le
 * parsing relève d'`ademe-parser`).
 *
 * Ne lève jamais : toute erreur (réponse HTTP non 200, délai dépassé, erreur
 * réseau) est retournée sous forme de `Failure` (`HttpError`). Le délai
 * `timeoutMs` couvre la réponse complète (en-têtes et corps).
 */
export async function fetchXML(
	type: "dpe" | "audit",
	id: string,
	options: Options,
): Promise<Result<string>> {
	const url = `https://api-externe.ademe.fr/api/v1/pub/${type}/${encodeURIComponent(id)}/xml`;
	const { timeoutMs = DEFAULT_TIMEOUT_MS } = options;
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), timeoutMs);

	let status: number;
	let body: string;
	try {
		const response = await fetch(url, {
			signal: controller.signal,
			headers: {
				client_id: options.client_id,
				client_secret: options.client_secret,
			},
		});
		status = response.status;
		body = await response.text();
	} catch (cause) {
		// L'annulation par notre contrôleur est le seul signal fiable d'un
		// délai dépassé : l'erreur levée varie selon l'étape interrompue.
		return buildFailure(
			controller.signal.aborted
				? new PackageError(
						ErrorCode.HTTP_TIMEOUT,
						`Délai de ${timeoutMs} ms dépassé`,
						{
							cause,
						},
					)
				: new PackageError(
						ErrorCode.HTTP_NETWORK_ERROR,
						cause instanceof Error ? cause.message : String(cause),
						{ cause },
					),
		);
	} finally {
		clearTimeout(timeout);
	}

	return status === 200
		? buildSuccess(body)
		: buildFailure(toError(status, body));
}

const toErrorCode = (status: number): ErrorCode => {
	switch (status) {
		case 400:
			return ErrorCode.HTTP_BAD_REQUEST;
		case 401:
		case 403:
			return ErrorCode.HTTP_UNAUTHORIZED;
		case 404:
			return ErrorCode.HTTP_NOT_FOUND;
		case 429:
			return ErrorCode.HTTP_TOO_MANY_REQUESTS;
		default:
			if (status >= 500 && status < 600) return ErrorCode.HTTP_SERVER_ERROR;
			return ErrorCode.HTTP_ERROR;
	}
};

/**
 * Corps d'erreur de l'API : `errorDetails` si le corps est un JSON documenté,
 * statut HTTP et aperçu du corps sinon (corps vide, page HTML de passerelle).
 */
const toError = (status: number, body: string): PackageError => {
	let details: { reason?: string; message?: string } | undefined;
	try {
		details = JSON.parse(body)?.errorDetails;
	} catch {
		details = undefined;
	}

	const message = details?.message || preview(body) || `Réponse HTTP ${status}`;

	return new PackageError(toErrorCode(status), message, {
		status,
		reason: details?.reason,
	});
};

const preview = (body: string): string =>
	body.length > BODY_PREVIEW_LENGTH
		? `${body.slice(0, BODY_PREVIEW_LENGTH)}...`
		: body;
