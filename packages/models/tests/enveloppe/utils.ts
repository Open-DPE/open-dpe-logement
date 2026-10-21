import { expect } from "vitest";

/** Résultat minimal d'un `safeParse` Zod. */
type SafeParseResult = {
	success: boolean;
	error?: { issues: readonly { code: string; path: PropertyKey[] }[] };
};

/**
 * Vérifie qu'un guard accepte exactement les valeurs d'enum attendues.
 * `build` construit l'entité à tester à partir de chaque valeur d'enum.
 */
export function expectGuard<T, V extends string | null>(
	guard: (value: T) => boolean,
	build: (option: V) => T,
	options: readonly V[],
	expected: readonly V[],
) {
	for (const option of options) {
		expect(guard(build(option)), String(option)).toBe(
			expected.includes(option),
		);
	}
}

/** Vérifie qu'une validation échoue avec une issue `custom` sur le chemin donné. */
export function expectCustomIssue(
	result: SafeParseResult,
	path: PropertyKey[],
) {
	expect(result.success).toBe(false);
	expect(result.error?.issues).toContainEqual(
		expect.objectContaining({ code: "custom", path }),
	);
}
