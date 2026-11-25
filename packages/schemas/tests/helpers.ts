import { expect } from "vitest";
import {
	type Diagnostic,
	parseDiagnostic,
} from "../src/diagnostic/diagnostic.js";
import { ValidationError } from "../src/errors.js";
import { DIAGNOSTIC, patchAt } from "./diagnostic/diagnostic.fixtures.js";

export type Result =
	| { success: true; data: Diagnostic }
	| { success: false; error: ValidationError };

export type Path = (string | number)[];

/** Messages des règles métier communes à plusieurs entités. */
export const MESSAGES = {
	annee_min: "année inférieure à l'année de construction du bâtiment",
	annee_max: "année supérieure à l'année de visite",
	renovation_paroi:
		"année de rénovation inférieure à l'année de construction de la paroi",
	isolation_paroi:
		"année d'isolation inférieure à l'année de construction ou de rénovation de la paroi",
	reference_inconnue: "référence non trouvée",
	reference_dupliquee: "référence dupliquée",
	element_duplique: "élément dupliqué",
	plancher_haut: "type de plancher haut incompatible avec la configuration",
	sans_chauffage: "générateur référencé sans usage chauffage",
	sans_ecs: "générateur référencé sans usage eau chaude sanitaire",
	sans_refroidissement: "générateur référencé sans usage refroidissement",
	systeme_divise: "générateur référencé incompatible avec un système divisé",
	systeme_aeraulique:
		"générateur référencé incompatible avec un système aéraulique",
	systeme_hydraulique:
		"générateur référencé incompatible avec un système hydraulique",
} as const;

/** Normalise `data` sans lever la `ValidationError` ; toute autre exception est relancée. */
export function tryParse(data: unknown): Result {
	try {
		return { success: true, data: parseDiagnostic(data) };
	} catch (error) {
		if (error instanceof ValidationError) return { success: false, error };
		throw error;
	}
}

/** Normalise `DIAGNOSTIC` après application de `patch` sur l'élément situé à `path`. */
export function parseWith(path: Path, patch: Record<string, unknown>): Result {
	return tryParse(patchAt(DIAGNOSTIC, path, patch));
}

/** Issues du résultat, au format `chemin : message`. */
export function issuesOf(result: Result): string[] {
	if (result.success) return [];
	return result.error.issues.map(
		({ path, message }) => `${path.join(".")} : ${message}`,
	);
}

/** Chemins des issues du résultat. */
export function pathsOf(result: Result): string[] {
	if (result.success) return [];
	return result.error.issues.map(({ path }) => path.join("."));
}

/** Vérifie le succès du résultat, en affichant les issues sinon. */
export function expectValid(result: Result) {
	expect(issuesOf(result)).toEqual([]);
	expect(result.success).toBe(true);
}

/** Vérifie une issue de règle métier : message exact sur le chemin donné. */
export function expectIssue(result: Result, path: Path, message: string) {
	expect(issuesOf(result)).toContain(`${path.join(".")} : ${message}`);
}

/** Vérifie une issue de structure (Zod) sur le chemin donné ou l'un de ses descendants. */
export function expectStructureIssue(result: Result, path: Path) {
	const prefix = path.join(".");
	expect(pathsOf(result)).toSatisfy((paths: string[]) =>
		paths.some((p) => p === prefix || p.startsWith(`${prefix}.`)),
	);
}

/** Vérifie qu'aucune issue ne porte sur le chemin donné. */
export function expectNoIssueAt(result: Result, path: Path) {
	expect(pathsOf(result)).not.toContain(path.join("."));
}
