import * as schemas from "@open-dpe-logement/schemas";
import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/enum/index.js";
import { mount } from "./helpers.js";

const TAG = "open-dpe-logement-enum";

/**
 * Énumération du schéma public -> attribut `name` du composant.
 * Toute énumération exportée par `schemas` doit figurer dans cette table.
 * Une énumération dérivée (sous-ensemble) utilise le `name` de son énumération parente.
 */
const NAMES: Record<string, string> = {
	"batiment.CodeDepartement": "batiment:code-departement",
	"batiment.TypeBatiment": "batiment:type",
	"batiment.appartement.Position": "batiment:appartement:position",
	"batiment.appartement.Typologie": "batiment:appartement:typologie",
	"chauffage.TauxCharge": "chauffage:taux-charge",
	"chauffage.TypeChauffage": "chauffage:type",
	"chauffage.emetteur.TemperatureDistribution":
		"chauffage:emetteur:temperature-distribution",
	"chauffage.emetteur.TypeEmetteur": "chauffage:emetteur:type",
	"chauffage.installation.TypeProgrammation":
		"chauffage:installation:type-programmation",
	"chauffage.installation.TypeRegulation":
		"chauffage:installation:type-regulation",
	"chauffage.installation.UsageSolaire": "chauffage:installation:usage-solaire",
	"chauffage.systeme.Role": "chauffage:systeme:role",
	"chauffage.systeme.TypeDistribution": "chauffage:systeme:type-distribution",
	"chauffage.systeme.TypeEmission": "chauffage:systeme:type-emission",
	"common.Energie": "energie",
	"common.Mois": "mois",
	"common.Scenario": "scenario",
	"common.Usage": "usage",
	"common.UsageElectricite": "usage-electricite",
	"common.ZoneClimatique": "zone-climatique",
	"diagnostic.Etiquette": "diagnostic:etiquette",
	"diagnostic.Methode": "diagnostic:methode",
	"ecs.installation.UsageSolaire": "ecs:installation:usage-solaire",
	"ecs.systeme.Bouclage": "ecs:systeme:bouclage",
	"enveloppe.ConfortEte": "enveloppe:confort-ete",
	"enveloppe.Inertie": "enveloppe:inertie",
	"enveloppe.baie.NatureLameAir": "enveloppe:baie:nature-lame-air",
	"enveloppe.baie.TypeBaie": "enveloppe:baie:type",
	"enveloppe.baie.TypeFermeture": "enveloppe:baie:type-fermeture",
	"enveloppe.baie.TypeSurvitrage": "enveloppe:baie:type-survitrage",
	"enveloppe.localNonChauffe.TypeLocalNonChauffe":
		"enveloppe:local-non-chauffe:type",
	"enveloppe.masque.SecteurOrientation": "enveloppe:masque:secteur-orientation",
	"enveloppe.masque.TypeMasque": "enveloppe:masque:type",
	"enveloppe.mur.Doublage": "enveloppe:mur:doublage",
	"enveloppe.mur.Materiau": "enveloppe:mur:materiau",
	"enveloppe.paroi.Inertie": "enveloppe:paroi:inertie",
	"enveloppe.paroi.MateriauMenuiserie": "enveloppe:paroi:materiau-menuiserie",
	"enveloppe.paroi.Mitoyennete": "enveloppe:paroi:mitoyennete",
	"enveloppe.paroi.Orientation": "enveloppe:paroi:orientation",
	"enveloppe.paroi.TypeIsolation": "enveloppe:paroi:type-isolation",
	"enveloppe.paroi.TypeParoi": "enveloppe:paroi:type",
	"enveloppe.paroi.TypePose": "enveloppe:paroi:type-pose",
	"enveloppe.paroi.TypeVitrage": "enveloppe:paroi:type-vitrage",
	"enveloppe.plancherBas.TypePlancherBas": "enveloppe:plancher-bas:type",
	"enveloppe.plancherHaut.Configuration":
		"enveloppe:plancher-haut:configuration",
	"enveloppe.plancherHaut.TypePlancherHaut": "enveloppe:plancher-haut:type",
	"enveloppe.pontThermique.TypePontThermique": "enveloppe:pont-thermique:type",
	"enveloppe.porte.MateriauMenuiserie": "enveloppe:paroi:materiau-menuiserie",
	"enveloppe.porte.TypeVitrage": "enveloppe:paroi:type-vitrage",
	"generateur.BienergieGenerateur": "energie",
	"generateur.EnergieGenerateur": "energie",
	"generateur.Label": "generateur:label",
	"generateur.LabelChauffage": "generateur:label",
	"generateur.LabelEcs": "generateur:label",
	"generateur.ModeCombustion": "generateur:mode-combustion",
	"generateur.TypeGenerateur": "generateur:type",
	"generateur.TypeGenerateurChauffage": "generateur:type",
	"generateur.TypeGenerateurEcs": "generateur:type",
	"generateur.TypeGenerateurRefroidissement": "generateur:type",
	"production.panneauPhotovoltaique.Orientation":
		"production:panneau-photovoltaique:orientation",
	"ventilation.installation.TypeVentilation": "ventilation:installation:type",
	"ventilation.installation.TypeVentilationMecanique":
		"ventilation:installation:type",
	"ventilation.installation.TypeVentilationNaturelle":
		"ventilation:installation:type",
};

/** Codes d'erreur de validation : pas une donnée du diagnostic. */
const EXCLUSIONS = ["ISSUE_CODES"];

type Enumeration = Record<string, string | number>;

const isObject = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null;

const isEnumeration = (value: Record<string, unknown>): value is Enumeration =>
	Object.values(value).length > 0 &&
	Object.values(value).every(
		(v) => typeof v === "string" || typeof v === "number",
	);

/** Énumérations exportées par `schemas`, indexées par leur chemin. */
function collect(
	namespace: Record<string, unknown>,
	prefix = "",
): [string, Enumeration][] {
	return Object.entries(namespace).flatMap(([key, value]) => {
		const path = prefix ? `${prefix}.${key}` : key;
		if (!isObject(value) || EXCLUSIONS.includes(path)) return [];
		return isEnumeration(value) ? [[path, value]] : collect(value, path);
	});
}

const ENUMERATIONS = collect(schemas);

describe("exhaustivité des énumérations", () => {
	afterEach(() => {
		document.body.innerHTML = "";
		vi.restoreAllMocks();
	});

	it("couvre exactement les énumérations exportées par schemas", () => {
		const paths = ENUMERATIONS.map(([path]) => path);
		expect(paths.sort()).toEqual(Object.keys(NAMES).sort());
	});

	it.each(ENUMERATIONS)("%s : chaque valeur a un libellé", (path, values) => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const sansLibelle = Object.values(values).filter((value) => {
			const el = document.createElement(TAG);
			el.setAttribute("name", NAMES[path] ?? "");
			el.setAttribute("value", String(value));
			mount(el);
			return !el.textContent;
		});
		expect(sansLibelle).toEqual([]);
		expect(warn).not.toHaveBeenCalled();
	});
});
