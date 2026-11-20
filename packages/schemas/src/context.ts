import type { Issues, Path } from "./issues.js";
import type { Generateur } from "./generateur/generateur.js";

/**
 * Contexte de validation et de normalisation, calculé une fois par le diagnostic et transmis à
 * chaque entité. Restreint aux seules données nécessaires aux règles, pour
 * éviter toute dépendance des entités envers le diagnostic.
 *
 * @props annee_construction : Année de construction du bâtiment
 * @props annee_visite : Année de la visite pour l'établissement du diagnostic
 */
export type Context = {
	annee_construction: number;
	annee_visite: number;
	generateurs: readonly Generateur[];
	issues: Issues;
	path: Path;
};
