import * as z from "zod";
import type { DiagnosticDto } from "./diagnostic/diagnostic.js";

export type Context = {
	payload: DiagnosticDto;
	path: PropertyKey[];
	addIssue: z.RefinementCtx["addIssue"];
};

export const checkAnnee = (
	val: number | null | undefined,
	{ path, addIssue, payload }: Context,
): void => {
	const annee_visite = Number(payload.date_visite.slice(0, 4));
	const annee_construction = payload.batiment.annee_construction;

	if (val != null && val > annee_visite) {
		addIssue({
			path,
			code: "custom",
			message: "année supérieure à l'année de visite",
		});
	}
	if (val != null && val < annee_construction) {
		addIssue({
			path,
			code: "custom",
			message: "année inférieure à l'année de construction du bâtiment",
		});
	}
};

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

export const checkUniqueItems = <T>(
	collection: T[],
	getKey: (item: T) => string,
	{ path, addIssue }: Omit<Context, "payload">,
): void => {
	const store = new Set<string>();
	collection.forEach((item, index) => {
		const key = getKey(item);
		if (store.has(key)) {
			addIssue({
				code: "custom",
				path: [...path, index],
				message: "élément dupliqué",
			});
		}
		store.add(key);
	});
};

export const checkUniqueReferences = (
	collection: { reference: string }[],
	{ path, addIssue }: Omit<Context, "payload">,
): void => {
	const store = new Set<string>();
	collection.forEach(({ reference }, index) => {
		if (store.has(reference)) {
			addIssue({
				code: "custom",
				path: [...path, index, "reference"],
				message: "référence dupliquée",
			});
		}
		store.add(reference);
	});
};
