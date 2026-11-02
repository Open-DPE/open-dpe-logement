import type { Issues, Path } from "./issues.js";
import type { Generateur } from "./diagnostic/diagnostic.generateur.js";

/**
 * Contexte de normalisation, calculé une fois par le diagnostic et transmis à
 * chaque entité. Restreint aux seules données nécessaires aux règles, pour
 * éviter toute dépendance des entités envers le diagnostic.
 */
export type Context = {
	annee_construction: number;
	annee_etablissement: number;
	generateurs: readonly Generateur[];
	issues: Issues;
	path: Path;
};
