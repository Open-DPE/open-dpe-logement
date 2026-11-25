import type * as z from "zod";

export type Issue = {
	/** Chemin depuis la racine de la donnée. */
	readonly path: readonly PropertyKey[];
	readonly message: string;
};

/** Donnée non conforme. Le détail Zod est conservé en `cause`. */
export class ValidationError extends Error {
	override readonly name = "ValidationError";
	readonly issues: readonly Issue[];

	constructor(cause: z.ZodError) {
		super("Données invalides", { cause });
		this.issues = cause.issues.map(({ path, message }) => ({ path, message }));
	}
}
