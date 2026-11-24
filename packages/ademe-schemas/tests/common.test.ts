import { describe, expect, it } from "vitest";
import * as common from "../src/common/common.js";

/**
 * Textes requis par les XSD mais publiés vides (`<nom/>`) : `ademe-parser`
 * restitue un contenu vide par `null`.
 */
describe("textes vides", () => {
	it.each([
		["Adresse.label_brut", common.Adresse.shape.label_brut],
		[
			"DescriptifEnveloppe.nom",
			common.DescriptifEnveloppe.shape.nom,
		],
		[
			"DescriptifGesteEntretien.categorie_geste_entretien",
			common.DescriptifGesteEntretien.shape.categorie_geste_entretien,
		],
		[
			"EtapeTravaux.aide_financiere_locale",
			common.EtapeTravaux.shape.aide_financiere_locale,
		],
		[
			"EtapeTravaux.aide_financiere_nationale",
			common.EtapeTravaux.shape.aide_financiere_nationale,
		],
		[
			"ExpertiseAuditeur.explications_personnalisees",
			common.ExpertiseAuditeur.shape.explications_personnalisees,
		],
		[
			"ExpertiseAuditeur.observations_auditeur",
			common.ExpertiseAuditeur.shape.observations_auditeur,
		],
		[
			"RecommandationScenario.recommandation",
			common.RecommandationScenario.shape.recommandation,
		],
	])("%s accepte une valeur nulle ou absente", (_, schema) => {
		expect(schema.safeParse(null).success).toBe(true);
		expect(schema.safeParse(undefined).success).toBe(true);
	});

	// Sans référence, une entité ne peut pas être liée.
	it("les références restent requises", () => {
		const { reference } = common.Mur.shape.donnee_entree.shape;

		expect(reference.safeParse(null).success).toBe(false);
		expect(reference.safeParse(undefined).success).toBe(false);
	});
});
