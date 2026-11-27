import { describe, expect, expectTypeOf, it } from "vitest";
import * as api from "../src/index.js";
import type {
	batiment,
	chauffage,
	diagnostic,
	ecs,
	enveloppe,
	generateur,
	production,
	refroidissement,
	ventilation,
} from "../src/index.js";

const DOMAINES = [
	"batiment",
	"chauffage",
	"common",
	"diagnostic",
	"ecs",
	"enveloppe",
	"generateur",
	"production",
	"refroidissement",
	"ventilation",
] as const;

/**
 * Énumération métier : objet nommé en PascalCase dont toutes les valeurs sont
 * des chaînes (ex. `batiment.TypeBatiment`) ou des nombres (`chauffage.TauxCharge`).
 */
function isEnumeration(nom: string, valeur: unknown): boolean {
	return (
		/^[A-Z]/.test(nom) &&
		typeof valeur === "object" &&
		valeur !== null &&
		Object.values(valeur).every((v) => ["string", "number"].includes(typeof v))
	);
}

/**
 * Parcourt un namespace et renvoie le chemin de chaque valeur exportée qui
 * n'est ni une garde de type (`isXxx`), ni une fonction de validation
 * (`parseXxxDto`), ni une énumération, ni un namespace.
 */
function valeursInterdites(namespace: object, chemin: string): string[] {
	return Object.entries(namespace).flatMap(([nom, valeur]) => {
		const path = `${chemin}.${nom}`;
		if (isEnumeration(nom, valeur)) return [];
		if (typeof valeur === "function")
			return /^is[A-Z]|^parse[A-Z]\w*Dto$/.test(nom) ? [] : [path];
		if (valeur && typeof valeur === "object" && !("_zod" in valeur))
			return valeursInterdites(valeur, path);
		return [path];
	});
}

/** Fonctions de validation d'une entité : contrat public. */
const VALIDATIONS = [
	"batiment.parseBatimentDto",
	"batiment.appartement.parseAppartementDto",
	"chauffage.parseChauffageDto",
	"chauffage.cascade.parseCascadeDto",
	"chauffage.emetteur.parseEmetteurDto",
	"chauffage.installation.parseInstallationDto",
	"chauffage.systeme.parseSystemeDto",
	"ecs.parseEcsDto",
	"ecs.installation.parseInstallationDto",
	"ecs.systeme.parseSystemeDto",
	"enveloppe.parseEnveloppeDto",
	"enveloppe.baie.parseBaieDto",
	"enveloppe.localNonChauffe.parseLocalNonChauffeDto",
	"enveloppe.localNonChauffe.baie.parseBaieDto",
	"enveloppe.localNonChauffe.paroi.parseParoiDto",
	"enveloppe.masque.parseMasqueDto",
	"enveloppe.mur.parseMurDto",
	"enveloppe.niveau.parseNiveauDto",
	"enveloppe.plancherBas.parsePlancherBasDto",
	"enveloppe.plancherHaut.parsePlancherHautDto",
	"enveloppe.pontThermique.parsePontThermiqueDto",
	"enveloppe.porte.parsePorteDto",
	"generateur.parseGenerateurDto",
	"production.parseProductionDto",
	"production.panneauPhotovoltaique.parsePanneauPhotovoltaiqueDto",
	"refroidissement.parseRefroidissementDto",
	"refroidissement.installation.parseInstallationDto",
	"refroidissement.systeme.parseSystemeDto",
	"ventilation.parseVentilationDto",
	"ventilation.installation.parseInstallationDto",
];

/** Chemins des fonctions `parseXxx` des domaines (hors racine). */
function validations(namespace: object, chemin: string): string[] {
	return Object.entries(namespace).flatMap(([nom, valeur]) => {
		const path = chemin ? `${chemin}.${nom}` : nom;
		if (typeof valeur === "function")
			return chemin && /^parse/.test(nom) ? [path] : [];
		if (valeur && typeof valeur === "object" && !("_zod" in valeur))
			return validations(valeur, path);
		return [];
	});
}

describe("API publique", () => {
	it("la racine expose les fonctions du diagnostic, l'erreur et les domaines", () => {
		expect(Object.keys(api).sort()).toEqual(
			[
				"ValidationError",
				"parseDiagnostic",
				"parseDiagnosticDto",
				"serializeDiagnostic",
				...DOMAINES,
			].sort(),
		);
	});

	it.each(DOMAINES)(
		"%s n'expose que des gardes, des validations DTO, des énumérations et des namespaces",
		(domaine) => {
			expect(valeursInterdites(api[domaine], domaine)).toEqual([]);
		},
	);

	it("les énumérations métier sont des objets de valeurs, homonymes de leur type", () => {
		expect(api.batiment.TypeBatiment.maison).toBe("maison");
		expect(api.batiment.CodeDepartement["2A"]).toBe("2A");
		expect(api.batiment.appartement.Typologie.T3).toBe("T3");
		expect(api.batiment.appartement.Position.rdc).toBe("rdc");
		expect(api.ventilation.installation.TypeVentilation.vmc_double_flux).toBe(
			"vmc_double_flux",
		);
		expect(api.production.panneauPhotovoltaique.Orientation.sud_est).toBe(
			"sud_est",
		);
		expect(api.enveloppe.paroi.Mitoyennete.local_non_chauffe).toBe(
			"local_non_chauffe",
		);
		expect(api.enveloppe.porte.TypeVitrage.double_vitrage).toBe(
			"double_vitrage",
		);
		expect(api.generateur.Label.ne_performance_a).toBe("ne_performance_a");
		expect(api.chauffage.systeme.TypeDistribution).toBeTypeOf("object");
		expect("safeParse" in api.batiment.TypeBatiment).toBe(false);
		expect("safeParse" in api.enveloppe.paroi.Mitoyennete).toBe(false);
		expectTypeOf<batiment.TypeBatiment>().toEqualTypeOf<
			"maison" | "immeuble"
		>();
		expectTypeOf<batiment.appartement.Typologie>().toEqualTypeOf<
			"T1" | "T2" | "T3" | "T4" | "T5" | "T6" | "T7"
		>();
	});

	it("les entités sont namespacées par domaine", () => {
		expect(api.enveloppe.localNonChauffe.baie.isBriqueVerre).toBeTypeOf(
			"function",
		);
		expect(api.chauffage.systeme.isSystemeCentral).toBeTypeOf("function");
		expect(api.generateur.isPac).toBeTypeOf("function");
		expect(api.batiment.isMaison).toBeTypeOf("function");
	});

	// Le nom `parseXxx` est réservé à la donnée normalisée (cf. `parseDiagnostic`).
	it("les validations d'entités renvoient un DTO", () => {
		expect(validations(api, "").sort()).toEqual(VALIDATIONS.sort());
		expectTypeOf(
			api.enveloppe.parseEnveloppeDto,
		).returns.toEqualTypeOf<enveloppe.EnveloppeDto>();
		expectTypeOf(
			api.chauffage.systeme.parseSystemeDto,
		).returns.toEqualTypeOf<chauffage.systeme.SystemeDto>();
		expectTypeOf(
			api.ventilation.parseVentilationDto,
		).returns.toEqualTypeOf<ventilation.VentilationDto>();
		expectTypeOf(
			api.ventilation.installation.parseInstallationDto,
		).returns.toEqualTypeOf<ventilation.installation.InstallationDto>();
	});

	it("les types des entités et des DTO sont exposés", () => {
		expectTypeOf<diagnostic.Diagnostic>().toHaveProperty("enveloppe");
		expectTypeOf<generateur.Chaudiere>().toHaveProperty("energie");
		expectTypeOf<batiment.appartement.Appartement>().toHaveProperty(
			"typologie",
		);
		expectTypeOf<chauffage.systeme.SystemeCentral>().toHaveProperty("reseau");
		expectTypeOf<chauffage.systeme.Emission>().toHaveProperty("emetteur");
		expectTypeOf<ecs.systeme.Systeme>().toHaveProperty("generateur");
		expectTypeOf<enveloppe.paroi.IsolationConnue>().toHaveProperty("type");
		expectTypeOf<enveloppe.porte.Porte>().toHaveProperty("position");
		expectTypeOf<enveloppe.localNonChauffe.paroi.Paroi>().toHaveProperty(
			"isolation",
		);
		expectTypeOf<enveloppe.EnveloppeDto>().toHaveProperty("murs");
		expectTypeOf<production.panneauPhotovoltaique.PanneauPhotovoltaique>().toHaveProperty(
			"modules",
		);
		expectTypeOf<refroidissement.systeme.Systeme>().toHaveProperty(
			"generateur",
		);
		expectTypeOf<ventilation.installation.VMCDoubleFlux>().toHaveProperty(
			"echangeur_thermique",
		);
		expectTypeOf<api.DiagnosticDto>().toEqualTypeOf<diagnostic.DiagnosticDto>();
		expectTypeOf<api.Diagnostic>().toEqualTypeOf<diagnostic.Diagnostic>();
	});
});
