import {
	addDependencies,
	create,
	divideDependencies,
	evaluateDependencies,
	multiplyDependencies,
	powDependencies,
	subtractDependencies,
	unaryMinusDependencies,
} from "mathjs/number";

// Instance limitée aux opérations arithmétiques utilisées par les expressions
// des tables de valeurs forfaitaires (+, -, *, /, ^). Les typages de
// `mathjs/number` déclarent les dépendances optionnelles : elles sont pourtant
// toutes fournies par ce point d'entrée.
const math = create({
	addDependencies,
	divideDependencies,
	evaluateDependencies,
	multiplyDependencies,
	powDependencies,
	subtractDependencies,
	unaryMinusDependencies,
} as Parameters<typeof create>[0]);

/**
 * Évalue une expression numérique issue d'une table de valeurs forfaitaires.
 * Une valeur déjà numérique est retournée telle quelle.
 */
export function evalue(
	expression: string | number,
	scope: Record<string, number> = {},
): number {
	if (typeof expression === "number") return expression;
	const value: unknown = math.evaluate(expression, { ...scope });
	if (typeof value !== "number" || !Number.isFinite(value))
		throw new Error(
			`Expression « ${expression} » : résultat non numérique (${String(value)}).`,
		);
	return value;
}
