import * as z from "zod";
import type { DiagnosticDto } from "./diagnostic/diagnostic.js";

export type Context = {
	payload: DiagnosticDto;
	path: PropertyKey[];
	addIssue: z.RefinementCtx["addIssue"];
};

/** Règle de schéma : `val` supérieure ou égale à l'année de construction du bâtiment. */
export const checkAnneeConstruction = (
	val: number | null | undefined,
	annee_construction: number,
	{ path, addIssue }: Omit<Context, "payload">,
): void => {
	if (val != null && val < annee_construction) {
		addIssue({
			path,
			code: "custom",
			message: "année inférieure à l'année de construction du bâtiment",
		});
	}
};

/** `val` inférieure ou égale à l'année de visite. */
export const checkAnneeVisite = (
	val: number | null | undefined,
	{ path, addIssue, payload }: Context,
): void => {
	const annee_visite = Number(payload.date_visite.slice(0, 4));
	if (val != null && val > annee_visite) {
		addIssue({
			path,
			code: "custom",
			message: "année supérieure à l'année de visite",
		});
	}
};

/** `val` comprise entre l'année de construction du bâtiment et l'année de visite. */
export const checkAnnee = (
	val: number | null | undefined,
	ctx: Context,
): void => {
	checkAnneeVisite(val, ctx);
	checkAnneeConstruction(val, ctx.payload.batiment.annee_construction, ctx);
};

/**
 * Entité référencée, sans issue : l'existence de la référence est contrôlée
 * par le schéma de l'entité qui porte la collection.
 */
export const findEntity = <T extends { reference: string }>(
	reference: string,
	collection: readonly T[],
): T | undefined => collection.find((item) => item.reference === reference);

export const checkEntityExists = <T extends { reference: string }>(
	reference: string,
	collection: readonly T[],
	{ path, addIssue }: Omit<Context, "payload">,
): T | false => {
	const match = collection.find((item) => item.reference === reference);
	if (!match) {
		addIssue({
			path,
			code: "custom",
			message: "référence non trouvée",
		});
		return false;
	}
	return match;
};

/**
 * Règle de schéma (`superRefine`) : éléments uniques au sein de la collection,
 * comparés par `getKey`. Chemins relatifs à la collection : l'issue porte sur
 * l'élément dupliqué.
 */
export const checkUniqueItems =
	<T>(getKey: (item: T) => string) =>
	(collection: T[], ctx: Pick<z.RefinementCtx, "addIssue">): void => {
		const store = new Set<string>();
		collection.forEach((item, index) => {
			const key = getKey(item);
			if (store.has(key)) {
				ctx.addIssue({
					code: "custom",
					path: [index],
					message: "élément dupliqué",
				});
			}
			store.add(key);
		});
	};

/**
 * Règle de schéma (`superRefine`) : références uniques au sein de la collection.
 * Chemins relatifs à la collection : l'issue porte sur la référence dupliquée.
 */
export const checkUniqueReferences = (
	collection: { reference: string }[],
	ctx: Pick<z.RefinementCtx, "addIssue">,
): void => {
	const store = new Set<string>();
	collection.forEach(({ reference }, index) => {
		if (store.has(reference)) {
			ctx.addIssue({
				code: "custom",
				path: [index, "reference"],
				message: "référence dupliquée",
			});
		}
		store.add(reference);
	});
};
