import { describe, expect, it } from "vitest";
import {
	type Context,
	checkAnnee,
	checkEntityExists,
	checkUniqueItems,
	checkUniqueReferences,
} from "../src/parser.js";
import {
	ANNEE_CONSTRUCTION,
	ANNEE_ETABLISSEMENT,
	DIAGNOSTIC,
} from "./diagnostic/diagnostic.fixtures.js";
import { MESSAGES } from "./helpers.js";

/** Contexte de normalisation dont les issues sont collectées. */
const collect = () => {
	const issues: { path: PropertyKey[]; message: string }[] = [];
	const ctx: Context = {
		payload: DIAGNOSTIC,
		path: ["racine"],
		addIssue: (issue) => {
			const { path, message } = issue as (typeof issues)[number];
			issues.push({ path, message });
		},
	};
	return { ctx, issues };
};

describe("checkAnnee", () => {
	it.each([null, undefined, ANNEE_CONSTRUCTION, ANNEE_ETABLISSEMENT])(
		"accepte %s",
		(annee) => {
			const { ctx, issues } = collect();
			checkAnnee(annee, ctx);
			expect(issues).toEqual([]);
		},
	);

	it.each([
		[0, MESSAGES.annee_min],
		[ANNEE_CONSTRUCTION - 1, MESSAGES.annee_min],
		[ANNEE_ETABLISSEMENT + 1, MESSAGES.annee_max],
	])("rejette %s", (annee, message) => {
		const { ctx, issues } = collect();
		checkAnnee(annee, ctx);
		expect(issues).toEqual([{ path: ["racine"], message }]);
	});
});

describe("checkEntityExists", () => {
	const entities = [{ reference: "a" }, { reference: "b" }];

	it("renvoie l'entité référencée", () => {
		const { ctx, issues } = collect();
		expect(checkEntityExists("b", entities, ctx)).toBe(entities[1]);
		expect(issues).toEqual([]);
	});

	it("renvoie false et ajoute une issue si l'entité n'existe pas", () => {
		const { ctx, issues } = collect();
		expect(checkEntityExists("c", entities, ctx)).toBe(false);
		expect(issues).toEqual([
			{ path: ["racine"], message: MESSAGES.reference_inconnue },
		]);
	});
});

describe("Unicité", () => {
	// Règle de schéma : chemins relatifs à la collection.
	it("checkUniqueReferences ajoute une issue par doublon", () => {
		const { ctx, issues } = collect();
		checkUniqueReferences(
			["a", "b", "a", "a"].map((reference) => ({ reference })),
			ctx,
		);
		expect(issues).toEqual(
			[2, 3].map((index) => ({
				path: [index, "reference"],
				message: MESSAGES.reference_dupliquee,
			})),
		);
	});

	it("checkUniqueItems ajoute une issue par doublon", () => {
		const { ctx, issues } = collect();
		checkUniqueItems((item: string) => item)(["a", "b", "a"], ctx);
		expect(issues).toEqual([{ path: [2], message: MESSAGES.element_duplique }]);
	});
});
