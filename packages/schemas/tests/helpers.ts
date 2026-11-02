import { expect } from "vitest";
import { parseDiagnostic } from "../src/diagnostic/diagnostic.js";
import type { IssueCode } from "../src/issues.js";
import { DIAGNOSTIC, patchAt } from "./diagnostic/diagnostic.fixtures.js";

export type Result = ReturnType<typeof parseDiagnostic>;
export type Path = (string | number)[];

/** Préfixe des chemins d'issues produits par les règles métier. */
export const ROOT: Path = ["diagnostic"];

/** Normalise `DIAGNOSTIC` après application de `patch` sur l'élément situé à `path`. */
export function parseWith(path: Path, patch: Record<string, unknown>): Result {
	return parseDiagnostic(patchAt(DIAGNOSTIC, path, patch));
}

/** Issues du résultat, au format `code chemin` (`params.code` pour les règles métier). */
export function issuesOf(result: Result): string[] {
	if (result.success) return [];
	return result.error.issues.map((issue) => {
		const code =
			issue.code === "custom"
				? (issue as { params?: { code?: string } }).params?.code
				: issue.code;
		return `${code} ${issue.path.join(".")}`;
	});
}

/** Vérifie le succès du résultat, en affichant les issues sinon. */
export function expectValid(result: Result) {
	expect(issuesOf(result)).toEqual([]);
	expect(result.success).toBe(true);
}

/** Vérifie une issue de règle métier (chemin préfixé par `ROOT`). */
export function expectIssue(result: Result, path: Path, code: IssueCode) {
	expect(result.success).toBe(false);
	expect(issuesOf(result)).toContain(`${code} ${[...ROOT, ...path].join(".")}`);
}

/** Vérifie une issue de structure (Zod) sur le chemin donné ou l'un de ses descendants. */
export function expectStructureIssue(result: Result, path: Path) {
	expect(result.success).toBe(false);
	const prefix = path.join(".");
	const paths = issuesOf(result).map((issue) => issue.split(" ")[1]!);
	expect(paths.some((p) => p === prefix || p.startsWith(`${prefix}.`))).toBe(
		true,
	);
}

/** Vérifie qu'aucune issue de règle métier ne porte sur le chemin donné. */
export function expectNoIssueAt(result: Result, path: Path) {
	const paths = issuesOf(result).map((issue) => issue.split(" ")[1]);
	expect(paths).not.toContain([...ROOT, ...path].join("."));
}
