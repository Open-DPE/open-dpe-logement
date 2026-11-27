import {
	type Context,
	type Diagnostic,
	createContext,
} from "@open-dpe-logement/client";
import { appliqueGestes } from "@/handlers/applique-gestes";

/**
 * Contextes de calcul mis en cache par diagnostic initial, puis par ensemble
 * de gestes (`""` pour la situation initiale). Le moteur met en cache les
 * valeurs calculées pour la durée de vie d'un contexte : le réutiliser évite
 * de tout recalculer à chaque rendu.
 *
 * `WeakMap` : les contextes sont libérés avec le diagnostic, lui-même mis en
 * cache par `fetchDiagnostic` pour la session.
 */
const contextes = new WeakMap<Diagnostic, Map<string, Context>>();

const cle = (gestes: readonly string[]): string => [...gestes].sort().join(",");

/**
 * Contexte de calcul de la situation initiale (`gestes` vide) ou projetée.
 * Lève une `ValidationError` si les gestes produisent un diagnostic invalide.
 */
export function calcule(
	diagnostic: Diagnostic,
	gestes: readonly string[] = [],
): Context {
	let parDiagnostic = contextes.get(diagnostic);
	if (!parDiagnostic) {
		parDiagnostic = new Map();
		contextes.set(diagnostic, parDiagnostic);
	}

	const key = cle(gestes);
	let context = parDiagnostic.get(key);
	if (!context) {
		const situation =
			gestes.length === 0 ? diagnostic : appliqueGestes(diagnostic, gestes);
		context = createContext(situation);
		parDiagnostic.set(key, context);
	}
	return context;
}
