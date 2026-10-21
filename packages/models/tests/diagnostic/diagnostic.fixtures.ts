import type {
	Diagnostic,
	DiagnosticPerformance,
} from "../../src/diagnostic/types.js";

import {
	MAISON,
	withPerformance as withBatimentPerformance,
} from "../batiment/batiment.fixtures.js";
import {
	CHAUFFAGE,
	CHAUFFAGE_PERFORMANCE,
} from "../chauffage/chauffage.fixtures.js";
import { ECS, ECS_PERFORMANCE } from "../ecs/ecs.fixtures.js";
import {
	ENVELOPPE,
	ENVELOPPE_PERFORMANCE,
} from "../enveloppe/enveloppe.fixtures.js";
import {
	PRODUCTION,
	PRODUCTION_PERFORMANCE,
} from "../production/production.fixtures.js";
import {
	REFROIDISSEMENT,
	REFROIDISSEMENT_PERFORMANCE,
} from "../refroidissement/refroidissement.fixtures.js";
import {
	VENTILATION,
	VENTILATION_PERFORMANCE,
} from "../ventilation/ventilation.fixtures.js";

/** Année de construction du bâtiment (`MAISON`). */
export const ANNEE_CONSTRUCTION = MAISON.annee_construction;

/** Année d'établissement du diagnostic (`DIAGNOSTIC.date_etablissement`). */
export const ANNEE_ETABLISSEMENT = 2024;

/**
 * Diagnostic valide d'une maison construite en 1990, établi en 2024 : toutes les
 * années des fixtures de domaine sont comprises dans cet intervalle.
 */
export const DIAGNOSTIC: Diagnostic = {
	id: "d1a90000-0000-4000-8000-000000000001",
	date: "2024-06-01",
	date_visite: "2024-05-15",
	date_etablissement: "2024-06-01",
	batiment: MAISON,
	logement: null,
	enveloppe: ENVELOPPE,
	chauffage: CHAUFFAGE,
	ecs: ECS,
	ventilation: VENTILATION,
	refroidissement: REFROIDISSEMENT,
	production: PRODUCTION,
};

export const DIAGNOSTIC_PERFORMANCE: DiagnosticPerformance = {
	...DIAGNOSTIC,
	batiment: withBatimentPerformance(MAISON),
	enveloppe: ENVELOPPE_PERFORMANCE,
	chauffage: CHAUFFAGE_PERFORMANCE,
	ecs: ECS_PERFORMANCE,
	ventilation: VENTILATION_PERFORMANCE,
	refroidissement: REFROIDISSEMENT_PERFORMANCE,
	production: PRODUCTION_PERFORMANCE,
	data: {
		consommations: [],
		zone_climatique: "H1a",
		tbase: -9.5,
		cef: 150,
		cep: 200,
		eges: 20,
		etiquette_energie: "D",
		etiquette_climat: "C",
		confort_ete: "moyen",
	},
};

/**
 * Copie profonde de `value` dont l'élément situé à `path` reçoit `patch`.
 * Sert à dériver un cas invalide d'une fixture valide.
 */
export function patchAt<T>(
	value: T,
	path: (string | number)[],
	patch: Record<string, unknown>,
): T {
	const copy = structuredClone(value);
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const target = path.reduce<any>((node, key) => node[key], copy);
	Object.assign(target, patch);
	return copy;
}
