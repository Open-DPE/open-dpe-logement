import { type Context } from "./context.js";

export type Path = PropertyKey[];

export const ISSUE_CODES = {
	NOT_FOUND: "NOT_FOUND",
	UNPROCESSABLE: "UNPROCESSABLE",
} as const;

export type IssueCode = (typeof ISSUE_CODES)[keyof typeof ISSUE_CODES];

export type Issue = {
	code: "custom";
	path: Path;
	message: string;
	params: { code: IssueCode };
};

export interface Issues {
	addIssue(issue: Issue): void;
}

/**
 * Échec de normalisation. L'issue correspondante est toujours enregistrée
 * avant la levée : l'exception ne sert qu'à interrompre la normalisation.
 */
export class ParseError extends Error {
	constructor() {
		super("Échec de normalisation");
		this.name = "ParseError";
	}
}

export const addIssue = (props: {
	issues: Issues;
	path: Path;
	message: string;
	code: IssueCode;
}) => {
	const { issues, path, message, code } = props;
	// Propriétés explicites : `issues` (le contexte Zod) ne doit pas être recopié
	// dans l'issue, sous peine de référence circulaire.
	issues.addIssue({ code: "custom", path, message, params: { code } });
};

/**
 * Exécute une normalisation et renvoie `undefined` en cas de `ParseError`.
 * Toute autre exception (bug) est relancée, pour ne jamais produire un modèle
 * corrompu.
 */
export const capture = <T>(parse: () => T): T | undefined => {
	try {
		return parse();
	} catch (error) {
		if (error instanceof ParseError) return undefined;
		throw error;
	}
};

/**
 * Normalise chaque élément d'une collection. Tous les éléments sont traités,
 * même après un échec, pour enregistrer l'ensemble des issues en une passe.
 *
 * @throws {ParseError} si au moins un élément est en échec
 */
export const parseAll = <T, U>(
	items: readonly T[],
	parse: (item: T, index: number) => U,
): U[] => {
	const results = items.map((item, index) => capture(() => parse(item, index)));
	if (results.some((result) => result === undefined)) throw new ParseError();
	return results as U[];
};

/**
 * @throws {ParseError} si l'entité référencée n'existe pas
 */
export const bind = <T extends { reference: string }>(props: {
	entities: readonly T[];
	reference: string;
	issues: Issues;
	path: Path;
	message: string;
}): T => {
	const { reference, issues, path, message, entities } = props;
	const entity = entities.find((e) => e.reference === reference);

	if (!entity) {
		addIssue({
			issues,
			path,
			message,
			code: ISSUE_CODES.NOT_FOUND,
		});

		throw new ParseError();
	}
	return entity;
};

export const checkReferences = (props: {
	entities: readonly { reference: string }[];
	issues: Issues;
	path: Path;
}): void => {
	const { entities, issues, path } = props;
	checkNestedReferences({ collections: [{ entities, path }], issues });
};

/**
 * Unicité des références d'entités réparties dans plusieurs collections
 * (ex. systèmes de l'ensemble des installations d'un domaine). L'issue porte
 * sur le doublon, dans sa propre collection.
 */
export const checkNestedReferences = (props: {
	collections: readonly {
		entities: readonly { reference: string }[];
		path: Path;
	}[];
	issues: Issues;
}): void => {
	const { collections, issues } = props;
	const store = new Set<string>();
	collections.forEach(({ entities, path }) =>
		entities.forEach((entity, index) => {
			if (store.has(entity.reference)) {
				addIssue({
					issues,
					code: ISSUE_CODES.UNPROCESSABLE,
					path: [...path, index, "reference"],
					message: "Référence dupliquée",
				});
			}
			store.add(entity.reference);
		}),
	);
};

export const checkAnnee = (
	value: number | null | undefined,
	ctx: Context,
): void => {
	const { annee_construction, annee_visite, issues, path } = ctx;

	if (value && value < annee_construction) {
		addIssue({
			issues,
			path,
			message: "Valeur inférieure à l'année de construction du bâtiment",
			code: ISSUE_CODES.UNPROCESSABLE,
		});
	}
	if (value && value > annee_visite) {
		addIssue({
			issues,
			path,
			message: "Valeur supérieure à l'année de la visite",
			code: ISSUE_CODES.UNPROCESSABLE,
		});
	}
};
