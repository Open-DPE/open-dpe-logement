export const createReference = (
	...keys: (PropertyKey | null | undefined)[]
): string => `${keys.filter((k): k is PropertyKey => k != null).join(":")}`;

/**
 * Référence d'une entité que la donnée source ne permet pas d'identifier. Ne
 * correspond à aucune entité : rejetée par la validation, sans masquer les
 * autres règles métier. Les références cherchées sont conservées.
 */
export const createReferenceIntrouvable = (
	...references: (string | null | undefined)[]
): string => createReference("introuvable", ...references);

/**
 * Valeur d'une donnée obligatoire que la source ne permet pas d'établir. Jamais
 * admise par la validation, contrairement à `null` (générateur inconnu, donnée
 * facultative).
 */
export const invalide = <T>(): T => undefined as unknown as T;

/**
 * Recherche, dans une collection, l'élément désigné par l'une des références
 * candidates, par égalité stricte.
 */
export const findReferenceStricte = <T>(
	candidates: readonly (string | null | undefined)[],
	collection: readonly T[],
	reference: (item: T) => string | null | undefined,
): T | null => {
	for (const needle of candidates) {
		if (!needle) continue;
		const match = collection.find((item) => reference(item) === needle);
		if (match) return match;
	}
	return null;
};

/**
 * Recherche, dans une collection, l'élément désigné par l'une des références
 * candidates (références déjà normalisées par `ademe-parser`).
 *
 * 1. Égalité stricte, évaluée sur l'ensemble des candidates et de la
 *    collection avant toute correspondance approchée : "mur 10" n'est jamais
 *    lié à "mur 1" lorsque "mur 10" existe.
 * 2. À défaut, inclusion dans un sens ou dans l'autre ("mur 1" / "mur 1 nord"),
 *    retenue uniquement si un seul élément correspond : une correspondance
 *    ambiguë ("mur 1" ⊂ "mur 10", "mur 11") n'est pas résolue.
 *
 * Retourne `null` si aucun élément n'est identifiable sans ambiguïté.
 */
export const findReference = <T>(
	candidates: readonly (string | null | undefined)[],
	collection: readonly T[],
	reference: (item: T) => string | null | undefined,
): T | null => {
	const match = findReferenceStricte(candidates, collection, reference);
	if (match) return match;

	for (const needle of candidates) {
		if (!needle) continue;
		const matches = collection.filter((item) => {
			const value = reference(item);
			return !!value && (value.includes(needle) || needle.includes(value));
		});
		if (matches.length === 1) return matches[0] ?? null;
	}

	return null;
};
