export type FetchXMLOptions = {
	client_id: string;
	client_secret: string;
	timeoutMs?: number;
};

export type FetchXMLRequest = {
	type: "dpe" | "audit";
	id: string;
	options: FetchXMLOptions;
};

type FetchXMLErrorResponse = {
	success: false;
	errorDetails: {
		code: number;
		reason: string;
		message: string;
	};
};

/** Erreur documentée de l'API. */
export class HttpError extends Error {
	override readonly name = "HttpError";

	constructor(
		/** Code de l'erreur (`errorDetails.code`). */
		public readonly code: number,
		message: string,
	) {
		super(message);
	}
}

/**
 * Récupère le XML brut d'un DPE ou d'un Audit, sans aucun traitement (le
 * parsing relève d'`ademe-parser`).
 *
 * @see https://eu1.anypoint.mulesoft.com/exchange/portals/ademe/5dbd7b95-bc7d-47ed-be4a-d40b49eb8e47/x-ademe-externe-api/minor/1.0/console/method/%236307/
 * @see https://eu1.anypoint.mulesoft.com/exchange/portals/ademe/5dbd7b95-bc7d-47ed-be4a-d40b49eb8e47/x-ademe-externe-api/minor/1.0/console/method/%236091/
 *
 * @throws {HttpError} erreur documentée de l'API
 * @throws {SyntaxError} réponse en échec dont le corps n'est pas du JSON
 * @throws {DOMException} `TimeoutError` : délai `timeoutMs` dépassé
 * @throws {TypeError} erreur réseau, en-tête invalide ou corps d'erreur hors
 * format documenté
 * @throws {RangeError} `timeoutMs` négatif ou non entier
 */
export async function fetchXML({
	type,
	id,
	options,
}: FetchXMLRequest): Promise<string> {
	const { client_id, client_secret, timeoutMs = 5000 } = options;
	const response = await fetch(resolveUrl(type, id), {
		redirect: "manual",
		signal: AbortSignal.timeout(timeoutMs),
		headers: { client_id, client_secret },
	});

	if (response.status === 200) return await response.text();

	const error: FetchXMLErrorResponse = await response.json();
	throw new HttpError(error.errorDetails.code, error.errorDetails.message);
}

const resolveUrl = (type: "dpe" | "audit", id: string): string => {
	switch (type) {
		case "dpe":
			return `https://api-externe.ademe.fr/api/v1/pub/dpe/${encodeURIComponent(id)}/xml`;
		case "audit":
			return `https://api-externe.ademe.fr/api/v1/pub/audits/${encodeURIComponent(id)}/xml`;
	}
};
