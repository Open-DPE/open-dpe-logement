import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { vi } from "vitest";

/**
 * Échantillon réparti sur le corpus : la couverture du corpus complet relève
 * d'`ademe-schemas` et d'`ademe-mapper`.
 */
export async function loadSample(type: "dpe" | "audit", size: number) {
	const fixtures = await loadFixtures(type);
	if (fixtures.length === 0) {
		throw new Error(
			`Aucune fixture ${type} : npm run load (packages/ademe-fixtures)`,
		);
	}
	const step = Math.max(1, Math.floor(fixtures.length / size));
	return fixtures.filter((_, index) => index % step === 0).slice(0, size);
}

/** Simule la réponse de l'API de l'observatoire. */
export function stubFetch(body: string, status = 200) {
	const fetchMock = vi.fn(
		async (_url: string, _init: RequestInit) => new Response(body, { status }),
	);
	vi.stubGlobal("fetch", fetchMock);
	return fetchMock;
}

type Attempt<T> =
	{ data: T; error?: undefined } | { data?: undefined; error: unknown };

/** Valeur retournée, ou erreur levée. */
export function attempt<T>(fn: () => T): Attempt<T> {
	try {
		return { data: fn() };
	} catch (error) {
		return { error };
	}
}
