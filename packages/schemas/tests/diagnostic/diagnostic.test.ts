import { describe, expect, it } from "vitest";
import { isSystemeHydraulique } from "../../src/chauffage/chauffage.systeme.js";
import { isPontThermiquePlancherBasMur } from "../../src/enveloppe/enveloppe.pont-thermique.js";
import {
	ANNEE_CONSTRUCTION,
	ANNEE_ETABLISSEMENT,
	DIAGNOSTIC,
	patchAt,
} from "./diagnostic.fixtures.js";
import { GENERATEURS } from "../generateur/generateurs.fixtures.js";
import { DIAGNOSTIC_COMPLET } from "./diagnostic-complet.fixtures.js";
import {
	type Path,
	expectIssue,
	expectNoIssueAt,
	expectValid,
	issuesOf,
	MESSAGES,
	tryParse,
} from "../helpers.js";

describe("Fixture valide", () => {
	it("DIAGNOSTIC est valide", () => {
		const result = tryParse(DIAGNOSTIC);
		expect(issuesOf(result)).toEqual([]);
		expect(result.success).toBe(true);
	});

	it("les références sont liées aux entités normalisées", () => {
		const result = tryParse(DIAGNOSTIC);
		if (!result.success) throw result.error;
		const { enveloppe, chauffage, ecs, generateurs } = result.data;

		expect(enveloppe.murs[1]!.position.local_non_chauffe).toBe(
			enveloppe.locaux_non_chauffes[0],
		);
		const pont = enveloppe.ponts_thermiques[0]!;
		if (!isPontThermiquePlancherBasMur(pont))
			throw new Error("Pont thermique plancher bas / mur attendu");
		expect(pont.mur).toBe(enveloppe.murs[0]);
		expect(pont.paroi).toBe(enveloppe.planchers_bas[0]);

		const systeme = chauffage.installations[0]!.systemes[0]!;
		expect(systeme.generateur).toBe(generateurs[0]);
		if (!isSystemeHydraulique(systeme))
			throw new Error("Système hydraulique attendu");
		expect(systeme.reseau.emissions[0]!.emetteur).toBe(chauffage.emetteurs[0]);
		expect(ecs.installations[0]!.systemes[0]!.generateur).toBe(generateurs[1]);
	});
});

describe("Règles d'années", () => {
	describe("Bâtiment", () => {
		it("annee_construction postérieure au diagnostic", () => {
			const value = patchAt(DIAGNOSTIC, ["batiment"], {
				annee_construction: ANNEE_ETABLISSEMENT + 1,
			});
			expectIssue(
				tryParse(value),
				["batiment", "annee_construction"],
				MESSAGES.annee_max,
			);
		});
		it("annee_renovation antérieure à la construction", () => {
			const value = patchAt(DIAGNOSTIC, ["batiment"], {
				annee_renovation: ANNEE_CONSTRUCTION - 1,
			});
			expectIssue(
				tryParse(value),
				["batiment", "annee_renovation"],
				MESSAGES.annee_min,
			);
		});
		it("annee_renovation postérieure au diagnostic", () => {
			const value = patchAt(DIAGNOSTIC, ["batiment"], {
				annee_renovation: ANNEE_ETABLISSEMENT + 1,
			});
			expectIssue(
				tryParse(value),
				["batiment", "annee_renovation"],
				MESSAGES.annee_max,
			);
		});
	});

	/** Parois soumises aux règles sur `annee_construction` et `annee_renovation`. */
	const PAROIS: Path[] = [
		["enveloppe", "murs", 0],
		["enveloppe", "planchers_bas", 0],
		["enveloppe", "planchers_hauts", 0],
	];

	for (const path of PAROIS) {
		describe(path.join("."), () => {
			const target = [...path, "annee_construction"];

			it("annee_construction antérieure au bâtiment", () => {
				const value = patchAt(DIAGNOSTIC, path, {
					annee_construction: ANNEE_CONSTRUCTION - 1,
				});
				expectIssue(tryParse(value), target, MESSAGES.annee_min);
			});
			it("annee_construction postérieure au diagnostic", () => {
				const value = patchAt(DIAGNOSTIC, path, {
					annee_construction: ANNEE_ETABLISSEMENT + 1,
				});
				expectIssue(tryParse(value), target, MESSAGES.annee_max);
			});
			it("annee_construction aux bornes", () => {
				for (const annee of [ANNEE_CONSTRUCTION, ANNEE_ETABLISSEMENT]) {
					const value = patchAt(DIAGNOSTIC, path, {
						annee_construction: annee,
					});
					expectNoIssueAt(tryParse(value), target);
				}
			});
			it("annee_renovation antérieure à la construction de la paroi", () => {
				const value = patchAt(DIAGNOSTIC, path, {
					annee_construction: 2000,
					annee_renovation: 1999,
				});
				expectIssue(
					tryParse(value),
					[...path, "annee_renovation"],
					MESSAGES.renovation_paroi,
				);
			});
		});
	}

	/** Isolation connue, d'année d'installation donnée. */
	const isolation = (annee_installation: number) => ({
		isolation: {
			etat: true,
			type: "ite",
			annee_installation,
			epaisseur: null,
			resistance_thermique: null,
		},
	});

	for (const paroi of PAROIS) {
		describe(`${paroi.join(".")}.isolation`, () => {
			const target = [...paroi, "isolation", "annee_installation"];

			it("annee_installation antérieure au bâtiment", () => {
				const value = patchAt(
					DIAGNOSTIC,
					paroi,
					isolation(ANNEE_CONSTRUCTION - 1),
				);
				expectIssue(tryParse(value), target, MESSAGES.annee_min);
			});
			it("annee_installation antérieure à la construction de la paroi", () => {
				const value = patchAt(DIAGNOSTIC, paroi, {
					annee_construction: 2000,
					...isolation(1999),
				});
				expectIssue(tryParse(value), target, MESSAGES.isolation_paroi);
			});
			it("annee_installation postérieure au diagnostic", () => {
				const value = patchAt(
					DIAGNOSTIC,
					paroi,
					isolation(ANNEE_ETABLISSEMENT + 1),
				);
				expectIssue(tryParse(value), target, MESSAGES.annee_max);
			});
			it("annee_installation aux bornes", () => {
				for (const annee of [ANNEE_CONSTRUCTION, ANNEE_ETABLISSEMENT]) {
					const value = patchAt(DIAGNOSTIC, paroi, isolation(annee));
					expectNoIssueAt(tryParse(value), target);
				}
			});
		});
	}

	/**
	 * Équipements soumis aux règles sur `annee_installation` : chemin de
	 * l'entité, correctif appliqué et chemin de l'issue attendue.
	 */
	type Equipement = {
		path: Path;
		patch: (annee: number) => Record<string, unknown>;
		target: Path;
	};

	const anneeInstallation = (path: Path): Equipement => ({
		path,
		patch: (annee) => ({ annee_installation: annee }),
		target: [...path, "annee_installation"],
	});

	const EQUIPEMENTS: Equipement[] = [
		anneeInstallation(["enveloppe", "baies", 0]),
		anneeInstallation(["enveloppe", "portes", 0]),
		anneeInstallation(["chauffage", "emetteurs", 0]),
		anneeInstallation(["ventilation", "installations", 0]),
		{
			path: ["ecs", "installations", 0],
			patch: (annee) => ({
				solaire_thermique: {
					usage: "ecs",
					annee_installation: annee,
					fecs: null,
				},
			}),
			target: [
				"ecs",
				"installations",
				0,
				"solaire_thermique",
				"annee_installation",
			],
		},
	];

	for (const { path, patch, target } of EQUIPEMENTS) {
		describe(target.join("."), () => {
			it("antérieure au bâtiment", () => {
				const value = patchAt(DIAGNOSTIC, path, patch(ANNEE_CONSTRUCTION - 1));
				expectIssue(tryParse(value), target, MESSAGES.annee_min);
			});
			it("postérieure au diagnostic", () => {
				const value = patchAt(DIAGNOSTIC, path, patch(ANNEE_ETABLISSEMENT + 1));
				expectIssue(tryParse(value), target, MESSAGES.annee_max);
			});
			it("aux bornes", () => {
				for (const annee of [ANNEE_CONSTRUCTION, ANNEE_ETABLISSEMENT]) {
					const value = patchAt(DIAGNOSTIC, path, patch(annee));
					expect(tryParse(value).success).toBe(true);
				}
			});
		});
	}
});

describe("Références", () => {
	/** Références inconnues : chemin de l'entité, propriété à corrompre. */
	const INCONNUES: { path: Path; field: string; target?: Path }[] = [
		{
			path: ["enveloppe", "murs", 1, "position"],
			field: "reference_local_non_chauffe",
		},
		{ path: ["enveloppe", "baies", 0, "position"], field: "reference_baie" },
		{ path: ["enveloppe", "ponts_thermiques", 0], field: "reference_mur" },
		{ path: ["enveloppe", "ponts_thermiques", 0], field: "reference_paroi" },
		{
			path: ["chauffage", "installations", 0, "systemes", 0],
			field: "reference_generateur",
		},
		{
			path: [
				"chauffage",
				"installations",
				0,
				"systemes",
				0,
				"reseau",
				"emissions",
				0,
			],
			field: "reference_emetteur",
		},
		{
			path: ["ecs", "installations", 0, "systemes", 0],
			field: "reference_generateur",
		},
	];

	for (const { path, field } of INCONNUES) {
		it(`${[...path, field].join(".")} inconnue`, () => {
			const value = patchAt(DIAGNOSTIC, path, { [field]: "inconnue" });
			expectIssue(
				tryParse(value),
				[...path, field],
				MESSAGES.reference_inconnue,
			);
		});
	}

	it("générateur de chauffage référencé par un système ECS", () => {
		const path = ["ecs", "installations", 0, "systemes", 0];
		// La chaudière assure aussi l'ECS (usage déduit du type) : un convecteur
		// est un générateur de chauffage seul.
		const value = patchAt(
			{
				...DIAGNOSTIC,
				generateurs: [...DIAGNOSTIC.generateurs, GENERATEURS.convecteur],
			} as typeof DIAGNOSTIC,
			path,
			{ reference_generateur: GENERATEURS.convecteur.reference },
		);
		expectIssue(
			tryParse(value),
			[...path, "reference_generateur"],
			MESSAGES.sans_ecs,
		);
	});

	it("référence dupliquée", () => {
		const value = patchAt(DIAGNOSTIC, ["enveloppe", "murs", 1], {
			reference: "mur-exterieur",
		});
		expectIssue(
			tryParse(value),
			["enveloppe", "murs", 1, "reference"],
			MESSAGES.reference_dupliquee,
		);
	});

	it("ponts thermiques non liés si une paroi est en échec", () => {
		const value = patchAt(DIAGNOSTIC, ["enveloppe", "murs", 1, "position"], {
			reference_local_non_chauffe: "inconnue",
		});
		// Le pont `porte_mur` référence le mur en échec : aucune issue en double.
		expect(issuesOf(tryParse(value))).toEqual([
			`enveloppe.murs.1.position.reference_local_non_chauffe : ${MESSAGES.reference_inconnue}`,
		]);
	});
});

describe("Collecte des issues", () => {
	it("toutes les issues sont remontées en une passe", () => {
		let value = patchAt(DIAGNOSTIC, ["enveloppe", "ponts_thermiques", 4], {
			reference_mur: "inconnue",
		});
		value = patchAt(value, ["chauffage", "installations", 0, "systemes", 0], {
			reference_generateur: "chauffe-eau",
		});
		value = patchAt(value, ["ventilation", "installations", 0], {
			annee_installation: ANNEE_CONSTRUCTION - 1,
		});
		expect(issuesOf(tryParse(value)).sort()).toEqual(
			[
				`enveloppe.ponts_thermiques.4.reference_mur : ${MESSAGES.reference_inconnue}`,
				`chauffage.installations.0.systemes.0.reference_generateur : ${MESSAGES.sans_chauffage}`,
				`ventilation.installations.0.annee_installation : ${MESSAGES.annee_min}`,
			].sort(),
		);
	});
});

describe("Diagnostic", () => {
	it("rejette une date de visite postérieure à l'établissement", () => {
		expectIssue(
			tryParse({ ...DIAGNOSTIC, date_visite: "2024-06-02" }),
			["date_etablissement"],
			"date d'établissement inférieure à la date de visite",
		);
	});

	it("accepte une date de visite égale à l'établissement", () => {
		expect(tryParse({ ...DIAGNOSTIC, date_visite: "2024-06-01" }).success).toBe(
			true,
		);
	});

	it("ne borne pas les années par l'année en cours", () => {
		// Diagnostic établi dans le futur : seules les règles métier bornent les années.
		let value = patchAt(DIAGNOSTIC, [], {
			date_visite: "2100-01-01",
			date_etablissement: "2100-01-01",
		});
		value = patchAt(value, ["batiment"], { annee_construction: 2099 });
		value = patchAt(value, ["chauffage", "emetteurs", 0], {
			annee_installation: 2099,
		});
		value = patchAt(value, ["enveloppe", "murs", 0, "isolation"], {
			annee_installation: 2099,
		});
		value = patchAt(value, ["enveloppe", "baies", 0], {
			annee_installation: 2099,
		});
		value = patchAt(value, ["ventilation", "installations", 0], {
			annee_installation: 2099,
		});
		value = patchAt(value, ["generateurs", 0], { annee_installation: 2099 });
		value = patchAt(value, ["generateurs", 1], { annee_installation: 2099 });
		expect(issuesOf(tryParse(value))).toEqual([]);
	});
});

describe("Générateurs", () => {
	it("conserve un générateur non référencé", () => {
		const orphelin = { ...DIAGNOSTIC.generateurs[0]!, reference: "orphelin" };
		const result = tryParse({
			...DIAGNOSTIC,
			generateurs: [...DIAGNOSTIC.generateurs, orphelin],
		});
		expect(result.success).toBe(true);
		if (result.success)
			expect(result.data.generateurs.map((g) => g.reference)).toContain(
				"orphelin",
			);
	});

	it("rejette une référence de générateur dupliquée", () => {
		const doublon = { ...DIAGNOSTIC.generateurs[0]! };
		expectIssue(
			tryParse({
				...DIAGNOSTIC,
				generateurs: [...DIAGNOSTIC.generateurs, doublon],
			}),
			["generateurs", 2, "reference"],
			MESSAGES.reference_dupliquee,
		);
	});

	const target = ["generateurs", 0, "annee_installation"];

	it("rejette une année d'installation antérieure au bâtiment", () => {
		expectIssue(
			tryParse(
				patchAt(DIAGNOSTIC, ["generateurs", 0], {
					annee_installation: ANNEE_CONSTRUCTION - 1,
				}),
			),
			target,
			MESSAGES.annee_min,
		);
	});

	it("rejette une année d'installation postérieure au diagnostic", () => {
		expectIssue(
			tryParse(
				patchAt(DIAGNOSTIC, ["generateurs", 0], {
					annee_installation: ANNEE_ETABLISSEMENT + 1,
				}),
			),
			target,
			MESSAGES.annee_max,
		);
	});
});

describe("Rénovation des parois", () => {
	for (const path of [
		["enveloppe", "murs", 0],
		["enveloppe", "planchers_bas", 0],
		["enveloppe", "planchers_hauts", 0],
	] as Path[]) {
		it(`${path.join(".")}.annee_renovation postérieure au diagnostic`, () => {
			expectIssue(
				tryParse(
					patchAt(DIAGNOSTIC, path, {
						annee_renovation: ANNEE_ETABLISSEMENT + 1,
					}),
				),
				[...path, "annee_renovation"],
				MESSAGES.annee_max,
			);
		});
	}
});

describe("Unicité des références", () => {
	/** Modification produisant un doublon, et chemin de l'issue attendue. */
	const DOUBLONS: {
		nom: string;
		modifier: (value: typeof DIAGNOSTIC) => void;
		path: Path;
	}[] = [
		{
			nom: "installations de chauffage",
			modifier: (v) =>
				v.chauffage.installations.push({ ...v.chauffage.installations[0]! }),
			path: ["chauffage", "installations", 1, "reference"],
		},
		{
			nom: "systèmes de chauffage d'une installation",
			modifier: (v) => {
				const { systemes } = v.chauffage.installations[0]!;
				systemes.push({ ...systemes[0]! });
			},
			path: ["chauffage", "installations", 0, "systemes", 1, "reference"],
		},
		{
			nom: "cascades",
			modifier: (v) => {
				const cascade = {
					reference: "cascade",
					description: "",
					priorite: null,
					generateurs: ["chaudiere", "chaudiere-2"],
				};
				v.generateurs.push({ ...v.generateurs[0]!, reference: "chaudiere-2" });
				v.chauffage.cascades.push(cascade, { ...cascade });
			},
			path: ["chauffage", "cascades", 1, "reference"],
		},
		{
			nom: "installations ECS",
			modifier: (v) => v.ecs.installations.push({ ...v.ecs.installations[0]! }),
			path: ["ecs", "installations", 1, "reference"],
		},
		{
			nom: "systèmes ECS d'une installation",
			modifier: (v) => {
				const { systemes } = v.ecs.installations[0]!;
				systemes.push({ ...systemes[0]! });
			},
			path: ["ecs", "installations", 0, "systemes", 1, "reference"],
		},
		{
			nom: "installations de ventilation",
			modifier: (v) =>
				v.ventilation.installations.push({
					...v.ventilation.installations[0]!,
				}),
			path: ["ventilation", "installations", 1, "reference"],
		},
		{
			nom: "panneaux photovoltaïques",
			modifier: (v) => {
				const panneau = {
					reference: "pv",
					description: "",
					inclinaison: 30,
					orientation: "sud" as const,
					modules: 10,
					surface: null,
					installation_collective: false,
				};
				v.production.panneaux_photovoltaiques.push(panneau, { ...panneau });
			},
			path: ["production", "panneaux_photovoltaiques", 1, "reference"],
		},
	];

	for (const { nom, modifier, path } of DOUBLONS) {
		it(`rejette des ${nom} de même référence`, () => {
			const value = structuredClone(DIAGNOSTIC);
			modifier(value);
			expectIssue(tryParse(value), path, MESSAGES.reference_dupliquee);
		});
	}

	// Un système n'est référencé par aucune entité : l'unicité porte sur son installation.
	it.each(["chauffage", "ecs", "refroidissement"] as const)(
		"accepte des systèmes de même référence dans deux installations (%s)",
		(domaine) => {
			const value = structuredClone(DIAGNOSTIC_COMPLET);
			const installations: { reference: string }[] =
				value[domaine].installations;
			installations.push({
				...structuredClone(installations[0]!),
				reference: "installation-2",
			});
			expectValid(tryParse(value));
		},
	);

	it("rejette des systèmes de refroidissement d'une installation de même référence", () => {
		const value = structuredClone(DIAGNOSTIC_COMPLET);
		const { systemes } = value.refroidissement.installations[0]!;
		const index = systemes.push({ ...systemes[0]! }) - 1;
		expectIssue(
			tryParse(value),
			["refroidissement", "installations", 0, "systemes", index, "reference"],
			MESSAGES.reference_dupliquee,
		);
	});
});
