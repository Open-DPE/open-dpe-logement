import { describe, expect, it } from "vitest";
import {
	ValidationError,
	batiment,
	chauffage,
	ecs,
	enveloppe,
	generateur,
	parseDiagnosticDto,
	production,
	refroidissement,
	ventilation,
} from "../src/index.js";
import { DIAGNOSTIC } from "./diagnostic/diagnostic.fixtures.js";
import { DIAGNOSTIC_COMPLET } from "./diagnostic/diagnostic-complet.fixtures.js";
import { MESSAGES } from "./helpers.js";

// Fixtures validées : chaque entité est une donnée d'entrée valide de sa fonction.
const DTO = parseDiagnosticDto(DIAGNOSTIC);
const COMPLET = parseDiagnosticDto(DIAGNOSTIC_COMPLET);

const [INSTALLATION_CHAUFFAGE] = COMPLET.chauffage.installations;
const [SYSTEME_CHAUFFAGE] = INSTALLATION_CHAUFFAGE!.systemes;
const ETS = COMPLET.enveloppe.locaux_non_chauffes.find(
	enveloppe.localNonChauffe.isEspaceTamponSolarise,
);
const [MUR] = DTO.enveloppe.murs;
const [PORTE] = DTO.enveloppe.portes;
const [BAIE] = DTO.enveloppe.baies;
const MASQUE = COMPLET.enveloppe.baies.flatMap(
	({ position }) => position.masques,
)[0];

/** Issues levées par `parse`, au format `chemin : message` (vide si valide). */
function issuesOf(parse: () => unknown): string[] {
	try {
		parse();
		return [];
	} catch (error) {
		if (!(error instanceof ValidationError)) throw error;
		return error.issues.map(
			({ path, message }) => `${path.join(".")} : ${message}`,
		);
	}
}

/** Copie profonde de `value`, modifiée par `modifier`. */
function modifie<T>(value: T, modifier: (copie: T) => void): T {
	const copie = structuredClone(value);
	modifier(copie);
	return copie;
}

describe("Validation d'une entité", () => {
	it.each([
		["batiment", batiment.parseBatimentDto, COMPLET.batiment],
		[
			"batiment.appartement",
			batiment.appartement.parseAppartementDto,
			COMPLET.batiment.appartements_visites[0],
		],
		["chauffage", chauffage.parseChauffageDto, COMPLET.chauffage],
		[
			"chauffage.cascade",
			chauffage.cascade.parseCascadeDto,
			COMPLET.chauffage.cascades[0],
		],
		[
			"chauffage.emetteur",
			chauffage.emetteur.parseEmetteurDto,
			COMPLET.chauffage.emetteurs[0],
		],
		[
			"chauffage.installation",
			chauffage.installation.parseInstallationDto,
			INSTALLATION_CHAUFFAGE,
		],
		["chauffage.systeme", chauffage.systeme.parseSystemeDto, SYSTEME_CHAUFFAGE],
		["ecs", ecs.parseEcsDto, COMPLET.ecs],
		[
			"ecs.installation",
			ecs.installation.parseInstallationDto,
			COMPLET.ecs.installations[0],
		],
		[
			"ecs.systeme",
			ecs.systeme.parseSystemeDto,
			COMPLET.ecs.installations[0]!.systemes[0],
		],
		["enveloppe", enveloppe.parseEnveloppeDto, COMPLET.enveloppe],
		["enveloppe.baie", enveloppe.baie.parseBaieDto, BAIE],
		[
			"enveloppe.localNonChauffe",
			enveloppe.localNonChauffe.parseLocalNonChauffeDto,
			ETS,
		],
		[
			"enveloppe.localNonChauffe.baie",
			enveloppe.localNonChauffe.baie.parseBaieDto,
			ETS!.baies[0],
		],
		[
			"enveloppe.localNonChauffe.paroi",
			enveloppe.localNonChauffe.paroi.parseParoiDto,
			DTO.enveloppe.locaux_non_chauffes[0]!.parois[0],
		],
		["enveloppe.masque", enveloppe.masque.parseMasqueDto, MASQUE],
		["enveloppe.mur", enveloppe.mur.parseMurDto, MUR],
		[
			"enveloppe.niveau",
			enveloppe.niveau.parseNiveauDto,
			DTO.enveloppe.niveaux[0],
		],
		[
			"enveloppe.plancherBas",
			enveloppe.plancherBas.parsePlancherBasDto,
			DTO.enveloppe.planchers_bas[0],
		],
		[
			"enveloppe.plancherHaut",
			enveloppe.plancherHaut.parsePlancherHautDto,
			DTO.enveloppe.planchers_hauts[0],
		],
		[
			"enveloppe.pontThermique",
			enveloppe.pontThermique.parsePontThermiqueDto,
			DTO.enveloppe.ponts_thermiques[0],
		],
		["enveloppe.porte", enveloppe.porte.parsePorteDto, PORTE],
		["generateur", generateur.parseGenerateurDto, COMPLET.generateurs[0]],
		["production", production.parseProductionDto, COMPLET.production],
		[
			"production.panneauPhotovoltaique",
			production.panneauPhotovoltaique.parsePanneauPhotovoltaiqueDto,
			COMPLET.production.panneaux_photovoltaiques[0],
		],
		[
			"refroidissement",
			refroidissement.parseRefroidissementDto,
			COMPLET.refroidissement,
		],
		[
			"refroidissement.installation",
			refroidissement.installation.parseInstallationDto,
			COMPLET.refroidissement.installations[0],
		],
		[
			"refroidissement.systeme",
			refroidissement.systeme.parseSystemeDto,
			COMPLET.refroidissement.installations[0]!.systemes[0],
		],
		["ventilation", ventilation.parseVentilationDto, COMPLET.ventilation],
		[
			"ventilation.installation",
			ventilation.installation.parseInstallationDto,
			COMPLET.ventilation.installations[0],
		],
	] as [string, (val: unknown) => unknown, unknown][])(
		"%s : valide l'entité, rejette une donnée non conforme",
		(_, parse, entite) => {
			expect(entite).toBeDefined();
			expect(parse(entite)).toEqual(entite);
			expect(() => parse(null)).toThrow(ValidationError);
		},
	);

	it("normalise l'entité", () => {
		const result = ventilation.installation.parseInstallationDto({
			...COMPLET.ventilation.installations[0],
			reference: "  VMC  Principale ",
		});
		expect(result.reference).toBe("vmc principale");
	});
});

describe("Règles propres à l'entité", () => {
	// Chemins relatifs à l'entité validée
	it.each([
		[
			"des références dupliquées d'une collection",
			() =>
				chauffage.parseChauffageDto(
					modifie(COMPLET.chauffage, (v) => {
						v.emetteurs.push(v.emetteurs[0]!);
					}),
				),
			[
				`emetteurs.${COMPLET.chauffage.emetteurs.length}.reference : ${MESSAGES.reference_dupliquee}`,
			],
		],
		[
			"des références comparées après normalisation",
			() =>
				ventilation.parseVentilationDto({
					installations: [
						COMPLET.ventilation.installations[0],
						{
							...COMPLET.ventilation.installations[0],
							reference: ` ${COMPLET.ventilation.installations[0]!.reference.toUpperCase()} `,
						},
					],
				}),
			[`installations.1.reference : ${MESSAGES.reference_dupliquee}`],
		],
		[
			"un générateur cité deux fois dans une cascade",
			() =>
				chauffage.cascade.parseCascadeDto(
					modifie(COMPLET.chauffage.cascades[0]!, (v) => {
						v.generateurs.push(v.generateurs[0]!);
					}),
				),
			[
				`generateurs.${COMPLET.chauffage.cascades[0]!.generateurs.length} : ${MESSAGES.element_duplique}`,
			],
		],
		[
			"un émetteur desservi deux fois par un système",
			() =>
				chauffage.systeme.parseSystemeDto(
					modifie(SYSTEME_CHAUFFAGE!, (v) => {
						if (!v.reseau || !("emissions" in v.reseau))
							throw new Error("Système hydraulique attendu");
						v.reseau.emissions.push(v.reseau.emissions[0]!);
					}),
				),
			[`reseau.emissions.1 : ${MESSAGES.element_duplique}`],
		],
		[
			"un émetteur inconnu du chauffage",
			() =>
				chauffage.parseChauffageDto(
					modifie(COMPLET.chauffage, (v) => {
						v.emetteurs = [];
					}),
				),
			[
				`installations.0.systemes.0.reseau.emissions.0.reference_emetteur : ${MESSAGES.reference_inconnue}`,
			],
		],
		[
			"une année de rénovation antérieure à la construction du bâtiment",
			() =>
				batiment.parseBatimentDto({
					...COMPLET.batiment,
					annee_renovation: COMPLET.batiment.annee_construction - 1,
				}),
			[`annee_renovation : ${MESSAGES.annee_min}`],
		],
		[
			"un code INSEE hors des départements métropolitains",
			() =>
				batiment.parseBatimentDto({
					...COMPLET.batiment,
					adresse: { ...COMPLET.batiment.adresse, code_insee: "97411" },
				}),
			["adresse.code_insee : code INSEE hors des départements métropolitains"],
		],
		[
			"une rénovation de paroi antérieure à sa construction",
			() =>
				enveloppe.mur.parseMurDto({
					...MUR,
					annee_construction: 2000,
					annee_renovation: 1999,
				}),
			[`annee_renovation : ${MESSAGES.renovation_paroi}`],
		],
		[
			"une surface vitrée de porte supérieure à 60 %",
			() =>
				enveloppe.porte.parsePorteDto({
					...PORTE,
					vitrage: { surface: PORTE!.position.surface, type: null },
				}),
			[
				"vitrage.surface : surface vitrée supérieure à 60 % de la surface de la porte",
			],
		],
		[
			"une baie associée à elle-même",
			() =>
				enveloppe.baie.parseBaieDto(
					modifie(BAIE!, (v) => {
						v.position.reference_baie = v.reference;
					}),
				),
			["position.reference_baie : baie référencée par elle-même"],
		],
		[
			"un espace tampon solarisé sans baie verticale extérieure",
			() =>
				enveloppe.localNonChauffe.parseLocalNonChauffeDto(
					modifie(ETS!, (v) => {
						// Seule la baie horizontale est conservée
						v.baies = v.baies.filter(
							({ position }) => position.inclinaison === 0,
						);
					}),
				),
			[
				"baies : espace tampon solarisé sans baie verticale donnant sur l'extérieur",
			],
		],
		[
			"un local non chauffé inconnu de l'enveloppe",
			() =>
				enveloppe.parseEnveloppeDto(
					modifie(DTO.enveloppe, (v) => {
						v.locaux_non_chauffes = [];
						v.murs = v.murs.filter(
							({ position }) => position.reference_local_non_chauffe === null,
						);
						v.portes = [];
						v.ponts_thermiques = v.ponts_thermiques.filter(
							({ type }) => type !== "porte_mur",
						);
						v.planchers_bas[0]!.position = {
							...v.planchers_bas[0]!.position,
							mitoyennete: "local_non_chauffe",
							reference_local_non_chauffe: "garage",
						} as never;
					}),
				),
			[
				`planchers_bas.0.position.reference_local_non_chauffe : ${MESSAGES.reference_inconnue}`,
			],
		],
		[
			"une baie associée sans référence en retour",
			() =>
				enveloppe.parseEnveloppeDto(
					modifie(DTO.enveloppe, (v) => {
						v.baies[1]!.position.reference_baie = null;
					}),
				),
			[
				"baies.0.position.reference_baie : baie référencée sans référence en retour",
			],
		],
		[
			"une paroi de pont thermique inconnue",
			() =>
				enveloppe.parseEnveloppeDto(
					modifie(DTO.enveloppe, (v) => {
						const pont = v.ponts_thermiques[0]!;
						if (!("reference_paroi" in pont)) throw new Error("Paroi attendue");
						pont.reference_paroi = "inconnue";
					}),
				),
			[`ponts_thermiques.0.reference_paroi : ${MESSAGES.reference_inconnue}`],
		],
	] as [string, () => unknown, string[]][])(
		"rejette %s",
		(_, parse, attendu) => {
			expect(issuesOf(parse)).toEqual(attendu);
		},
	);
});

// Ces règles relèvent de `parseDiagnostic`.
describe("Règles qui dépendent du reste du diagnostic", () => {
	it.each([
		[
			"année de construction postérieure à la visite",
			() =>
				batiment.parseBatimentDto({
					...COMPLET.batiment,
					annee_construction: 2100,
				}),
		],
		[
			"année d'installation antérieure à la construction du bâtiment",
			() => enveloppe.baie.parseBaieDto({ ...BAIE, annee_installation: 1800 }),
		],
		[
			"générateur inconnu",
			() =>
				chauffage.systeme.parseSystemeDto({
					...SYSTEME_CHAUFFAGE,
					reference_generateur: "inconnu",
				}),
		],
		[
			"générateurs inconnus d'une cascade",
			() =>
				chauffage.cascade.parseCascadeDto({
					...COMPLET.chauffage.cascades[0],
					generateurs: ["inconnu-1", "inconnu-2"],
				}),
		],
		[
			"local non chauffé inconnu d'une paroi seule",
			() =>
				enveloppe.porte.parsePorteDto({
					...PORTE,
					position: {
						...PORTE!.position,
						reference_local_non_chauffe: "inconnu",
					},
				}),
		],
		[
			"paroi inconnue d'un pont thermique seul",
			() =>
				enveloppe.pontThermique.parsePontThermiqueDto({
					...DTO.enveloppe.ponts_thermiques[0],
					reference_mur: "inconnu",
				}),
		],
	] as [string, () => unknown][])("ne contrôle pas : %s", (_, parse) => {
		expect(issuesOf(parse)).toEqual([]);
	});
});
