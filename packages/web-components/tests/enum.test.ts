import { afterEach, describe, expect, it } from "vitest";
import "../src/enum/index.js";
import { mount } from "./helpers.js";

const TAG = "open-dpe-logement-enum";

describe(TAG, () => {
	afterEach(() => {
		document.body.innerHTML = "";
	});

	it("enregistré dans customElements", () => {
		expect(customElements.get(TAG)).toBeDefined();
	});

	describe("cycle de vie DOM", () => {
		it("connectedCallback rend la valeur après mount", () => {
			const el = document.createElement(TAG);
			el.setAttribute("name", "usage");
			el.setAttribute("value", "chauffage");
			const { unmount } = mount(el);
			expect(el.textContent).toBe("Chauffage");
			unmount();
		});

		it("attributeChangedCallback re-rend lors d'un changement de value", () => {
			const el = document.createElement(TAG);
			el.setAttribute("name", "usage");
			el.setAttribute("value", "chauffage");
			const { unmount } = mount(el);
			el.setAttribute("value", "ecs");
			expect(el.textContent).toBe("Eau chaude sanitaire");
			unmount();
		});
	});

	describe("mappings par domaine", () => {
		const cases: [string, string, string][] = [
			["usage", "chauffage", "Chauffage"],
			["usage", "ecs", "Eau chaude sanitaire"],
			["usage", "refroidissement", "Refroidissement"],
			["usage", "eclairage", "Éclairage"],
			["usage", "auxiliaires", "Auxiliaires"],
			["diagnostic:etiquette", "A", "A"],
			["diagnostic:etiquette", "G", "G"],
			["enveloppe:confort-ete", "bon", "Bon"],
			["enveloppe:confort-ete", "moyen", "Moyen"],
			["enveloppe:confort-ete", "insuffisant", "Insuffisant"],
			["batiment:type", "maison", "Maison individuelle"],
			["energie", "electricite", "Électricité"],
		];

		for (const [name, value, expected] of cases) {
			it(`name='${name}' value='${value}' → '${expected}'`, () => {
				const el = document.createElement(TAG);
				el.setAttribute("name", name);
				el.setAttribute("value", value);
				const { unmount } = mount(el);
				expect(el.textContent).toBe(expected);
				unmount();
			});
		}
	});

	describe("cas invalides", () => {
		it("value='null' → affiche '-'", () => {
			const el = document.createElement(TAG);
			el.setAttribute("name", "usage");
			el.setAttribute("value", "null");
			const { unmount } = mount(el);
			expect(el.textContent).toBe("-");
			unmount();
		});

		it("name inconnu → textContent inchangé (vide)", () => {
			const el = document.createElement(TAG);
			el.setAttribute("name", "inconnu");
			el.setAttribute("value", "foo");
			const { unmount } = mount(el);
			expect(el.textContent).toBe("");
			unmount();
		});

		it("value inconnue dans un name valide → textContent inchangé (vide)", () => {
			const el = document.createElement(TAG);
			el.setAttribute("name", "usage");
			el.setAttribute("value", "inconnue");
			const { unmount } = mount(el);
			expect(el.textContent).toBe("");
			unmount();
		});
	});

	describe("libellé rendu puis invalidé → libellé effacé", () => {
		const render = () => {
			const el = document.createElement(TAG);
			el.setAttribute("name", "usage");
			el.setAttribute("value", "chauffage");
			return mount(el).el;
		};

		it.each([
			["value", "inconnue"],
			["name", "inconnu"],
		])("%s inconnu", (attribute, value) => {
			const el = render();
			el.setAttribute(attribute, value);
			expect(el.textContent).toBe("");
		});

		it.each(["value", "name"])("%s retiré", (attribute) => {
			const el = render();
			el.removeAttribute(attribute);
			expect(el.textContent).toBe("");
		});
	});

	// Libellés de l'observatoire DPE-Audit
	describe("libellés", () => {
		it.each([
			[
				"enveloppe:local-non-chauffe:type",
				"comble_fortement_ventile",
				"Comble fortement ventilé",
			],
			[
				"enveloppe:local-non-chauffe:type",
				"comble_faiblement_ventile",
				"Comble faiblement ventilé",
			],
			[
				"enveloppe:baie:type-fermeture",
				"volets_roulants_pvc_bois_epaisseur_lte_12mm",
				"Volets roulants PVC ou bois - Épaisseur inférieure ou égale à 12mm",
			],
			[
				"enveloppe:baie:type-fermeture",
				"persienne_coulissante_epaisseur_lte_22mm",
				"Persienne coulissante - Épaisseur inférieure ou égale à 22mm",
			],
			[
				"enveloppe:baie:type-fermeture",
				"volet_battant_pvc_bois_epaisseur_lte_22mm",
				"Volet battant PVC ou bois - Épaisseur inférieure ou égale à 22mm",
			],
			[
				"enveloppe:plancher-bas:type",
				"bardeaux_et_remplissage",
				"Bardeaux et remplissage",
			],
			[
				"enveloppe:plancher-bas:type",
				"voutains_sur_solives_metalliques",
				"Voûtains sur solives métalliques",
			],
			[
				"enveloppe:plancher-bas:type",
				"voutains_briques_ou_moellons",
				"Voûtains en briques ou moellons",
			],
			["enveloppe:plancher-bas:type", "dalle_beton", "Dalle béton"],
			["usage-electricite", "eclairage", "Éclairage"],
			["generateur:type", "chauffe_eau", "Chauffe-eau"],
			[
				"generateur:type",
				"cet_air_ambiant",
				"Chauffe-eau thermodynamique sur air ambiant",
			],
			[
				"generateur:type",
				"cet_air_exterieur",
				"Chauffe-eau thermodynamique sur air extérieur",
			],
			[
				"generateur:type",
				"cet_air_extrait",
				"Chauffe-eau thermodynamique sur air extrait",
			],
			[
				"chauffage:systeme:type-distribution",
				"aeraulique",
				"Distribution aéraulique",
			],
			[
				"ventilation:installation:type",
				"vmc_basse_pression_hygroreglable_a",
				"VMC Basse pression hygroréglable - Type A",
			],
			[
				"ventilation:installation:type",
				"ventilation_naturelle_conduit_entrees_air_hygroreglables",
				"Ventilation naturelle par conduit avec entrées d'air hygroréglables",
			],
			["enveloppe:paroi:mitoyennete", "terre_plein", "Terre-plein"],
			[
				"enveloppe:paroi:type-vitrage",
				"double_vitrage_fe",
				"Double vitrage à faible émissivité",
			],
			[
				"enveloppe:paroi:type-vitrage",
				"triple_vitrage_fe",
				"Triple vitrage à faible émissivité",
			],
			["enveloppe:mur:materiau", "pise_ou_beton_terre", "Pisé ou béton terre"],
			["enveloppe:mur:materiau", "beton_machefer", "Béton mâchefer"],
			[
				"enveloppe:mur:materiau",
				"ossature_bois_avec_remplissage_tout_venant",
				"Ossature bois avec remplissage tout-venant",
			],
			[
				"enveloppe:mur:doublage",
				"indetermine",
				"Doublage rapporté de nature indéterminée",
			],
			[
				"enveloppe:plancher-bas:type",
				"plancher_entre_solives_metalliques",
				"Plancher entre solives métalliques",
			],
			[
				"enveloppe:plancher-bas:type",
				"plancher_bois_sur_solives_metalliques",
				"Plancher bois sur solives métalliques",
			],
			[
				"enveloppe:plancher-bas:type",
				"plancher_lourd_type_entrevous_terre_cuite_ou_poutrelles_beton",
				"Plancher lourd type entrevous terre cuite ou poutrelles béton",
			],
			[
				"enveloppe:plancher-haut:type",
				"plafond_entre_solives_metalliques",
				"Plafond entre solives métalliques",
			],
			[
				"enveloppe:plancher-haut:type",
				"plafond_bois_sur_solives_metalliques",
				"Plafond bois sur solives métalliques",
			],
			[
				"enveloppe:plancher-haut:type",
				"plafond_bois_sous_solives_metalliques",
				"Plafond bois sous solives métalliques",
			],
			["enveloppe:plancher-haut:type", "dalle_beton", "Dalle béton"],
			[
				"enveloppe:plancher-haut:type",
				"combles_amenages_sous_rampant",
				"Combles aménagés sous rampant",
			],
			["enveloppe:plancher-haut:type", "plafond_patre", "Plafond plâtre"],
			[
				"enveloppe:baie:type",
				"porte_fenetre_coulissante",
				"Porte-fenêtre coulissante",
			],
			[
				"enveloppe:baie:type",
				"porte_fenetre_battante",
				"Porte-fenêtre battante",
			],
			[
				"enveloppe:baie:type-fermeture",
				"venitiens_exterieurs_metal",
				"Vénitiens extérieurs en métal",
			],
			[
				"enveloppe:baie:type-fermeture",
				"fermeture_sans_ajours",
				"Fermeture sans ajours",
			],
			[
				"enveloppe:baie:type-fermeture",
				"volets_roulants_pvc_bois_epaisseur_gt_12mm",
				"Volets roulants PVC ou bois - Épaisseur supérieure à 12mm",
			],
			[
				"enveloppe:baie:type-fermeture",
				"persienne_coulissante_epaisseur_gt_22mm",
				"Persienne coulissante - Épaisseur supérieure à 22mm",
			],
			[
				"enveloppe:baie:type-fermeture",
				"volet_battant_pvc_bois_epaisseur_gt_22mm",
				"Volet battant PVC ou bois - Épaisseur supérieure à 22mm",
			],
			[
				"enveloppe:baie:type-fermeture",
				"fermeture_isolee_sans_ajours",
				"Fermeture isolée sans ajours",
			],
			[
				"enveloppe:local-non-chauffe:type",
				"circulation_sans_ouverture_exterieure",
				"Circulation sans ouverture extérieure",
			],
			[
				"enveloppe:local-non-chauffe:type",
				"circulation_avec_ouverture_exterieure",
				"Circulation avec ouverture extérieure",
			],
			[
				"enveloppe:local-non-chauffe:type",
				"circulation_avec_bouche_ou_gaine_desenfumage_ouverte",
				"Circulation avec bouche ou gaine de désenfumage ouverte",
			],
		])("name='%s' value='%s' → '%s'", (name, value, expected) => {
			const el = document.createElement(TAG);
			el.setAttribute("name", name);
			el.setAttribute("value", value);
			mount(el);
			expect(el.textContent).toBe(expected);
		});
	});
});
