import { createContext, serializeDiagnostic } from "@open-dpe-logement/client";
import { loadFixtures } from "@open-dpe-logement/fixtures";
import { beforeAll, describe, expect, it } from "vitest";
import { appliqueGestes } from "@/handlers/applique-gestes";
import { gestes } from "@/models/geste";

const IDS = gestes.map((g) => g.id);

// Échantillon du corpus réel : les fixtures doivent être chargées
// (`npm run load` dans packages/ademe-fixtures)
let fixtures: Awaited<ReturnType<typeof loadFixtures>>;

beforeAll(async () => {
	fixtures = await loadFixtures({ size: 30 });
}, 120_000);

describe("Gestes de travaux", () => {
	it.each([...IDS.map((id) => [id, [id]] as const), ["tous", IDS] as const])(
		"%s : diagnostic valide et calculable sur le corpus",
		(_, ids) => {
			for (const { diagnostic } of fixtures) {
				// Lève une ValidationError si le geste produit un diagnostic invalide
				const projete = appliqueGestes(diagnostic, ids);
				expect(createContext(projete).evalue("diagnostic . etiquette energie")).toMatch(/^[A-G]$/);
			}
		},
	);

	it("ne modifie pas le diagnostic d'origine", () => {
		const { diagnostic } = fixtures[0]!;
		const avant = JSON.stringify(serializeDiagnostic(diagnostic));
		appliqueGestes(diagnostic, IDS);
		expect(JSON.stringify(serializeDiagnostic(diagnostic))).toBe(avant);
	});

	it("ignore un geste inconnu", () => {
		const { diagnostic } = fixtures[0]!;
		expect(serializeDiagnostic(appliqueGestes(diagnostic, ["geste-inconnu"]))).toEqual(
			serializeDiagnostic(diagnostic),
		);
	});

	it("isoler les murs réduit leurs déperditions", () => {
		for (const { diagnostic } of fixtures.slice(0, 10)) {
			if (diagnostic.enveloppe.murs.length === 0) continue;
			const avant = createContext(diagnostic).evalue("enveloppe . dp").mur;
			const apres = createContext(appliqueGestes(diagnostic, ["isolation-murs"])).evalue("enveloppe . dp").mur;
			expect(apres).toBeLessThanOrEqual(avant);
		}
	});
});
