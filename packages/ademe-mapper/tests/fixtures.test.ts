import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import { audit, dpe } from "@open-dpe-logement/ademe-schemas";
import {
	type DiagnosticDto,
	ValidationError,
	parseDiagnostic,
} from "@open-dpe-logement/schemas";
import { describe, expect, it } from "vitest";
import { type Input, createContext, mapDiagnostic } from "../src/index.js";
import {
	INCOMPATIBILITES,
	OBJECTIFS,
	PONTS_AUTRES_MAX,
} from "./incompatibilites.js";

/**
 * Tests d'intégration sur le corpus réel (régénérable, hors dépôt).
 *
 * - Un diagnostic est mappé sans exception.
 * - Ses issues de validation ne portent que sur les chemins recensés dans
 *   `INCOMPATIBILITES`.
 * - Le taux de transformation par version atteint son objectif (`OBJECTIFS`).
 * - La part des ponts thermiques de repli est limitée (`PONTS_AUTRES_MAX`) : le
 *   diagnostic restant valide, une stratégie d'identification défaillante ne
 *   serait pas détectée autrement.
 */

type Type = "dpe" | "audit";
type Diagnostic = { id: string; version: string; input: Input };

/** Chemin d'issue normalisé : index de tableau remplacés par `*`. */
const normalizePath = (path: readonly PropertyKey[]): string =>
	path.map((part) => (typeof part === "number" ? "*" : String(part))).join(".");

/** Chemins distincts des issues de validation du diagnostic mappé. */
function cheminsInvalides(data: DiagnosticDto): string[] {
	try {
		parseDiagnostic(data);
		return [];
	} catch (error) {
		if (!(error instanceof ValidationError)) throw error;
		return [...new Set(error.issues.map(({ path }) => normalizePath(path)))];
	}
}

// Un échec lève : le corpus est garanti valide par les tests d'`ademe-schemas`,
// l'ignorer masquerait une fixture non couverte.
const corpus: Record<Type, Diagnostic[]> = {
	dpe: (await loadFixtures("dpe")).map(({ id, xml }): Diagnostic => {
		const data = dpe.parseDPE(parseXML(xml));
		return {
			id,
			version: data.enum_version_id,
			input: { ...data, type: "dpe" },
		};
	}),
	audit: (await loadFixtures("audit")).flatMap(({ id, xml }) => {
		const data = audit.parseAudit(parseXML(xml));
		return data.logement_collection.map((logement): Diagnostic => {
			const { enum_scenario_id, enum_etape_id } =
				logement.caracteristique_generale;
			return {
				id: `${id} ${enum_scenario_id}/${enum_etape_id}`,
				version: data.enum_version_audit_id,
				input: { ...data, type: "audit", logement },
			};
		});
	}),
};

describe.each<Type>(["dpe", "audit"])("mapDiagnostic — %s", (type) => {
	const taux = new Map<string, { total: number; valides: number }>();
	const ponts = { total: 0, autres: 0 };

	it.each(corpus[type])(
		"$id (v$version) : diagnostic valide ou incompatibilité connue",
		({ version, input }) => {
			const data = mapDiagnostic(createContext(input));
			const chemins = cheminsInvalides(data);

			for (const { type } of data.enveloppe.ponts_thermiques) {
				ponts.total++;
				if (type === "autre") ponts.autres++;
			}

			const item = taux.get(version) ?? { total: 0, valides: 0 };
			item.total++;
			if (chemins.length === 0) item.valides++;
			taux.set(version, item);

			expect(chemins.filter((chemin) => !(chemin in INCOMPATIBILITES))).toEqual(
				[],
			);
		},
	);

	// Évalués après les tests ci-dessus, qui alimentent les taux.
	it(`au plus ${PONTS_AUTRES_MAX[type]} % de ponts thermiques de repli`, () => {
		if (ponts.total === 0) return; // Corpus non chargé
		expect((ponts.autres / ponts.total) * 100).toBeLessThanOrEqual(
			PONTS_AUTRES_MAX[type],
		);
	});

	it.each(Object.entries(OBJECTIFS[type]))(
		"v%s : au moins %d %% de diagnostics valides",
		(version, objectif) => {
			const item = taux.get(version);
			if (!item) return; // Version absente du corpus chargé
			expect((item.valides / item.total) * 100).toBeGreaterThanOrEqual(
				objectif,
			);
		},
	);
});
