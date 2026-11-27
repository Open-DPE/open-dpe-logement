import type { Diagnostic } from "@open-dpe-logement/client";
import { v4 as uuid } from "uuid";
import { z } from "zod";
import { formatAdresse } from "./adresse";
import { gestes as catalogue } from "./geste";

/**
 * Scénario de travaux : ensemble de gestes appliqués à la situation initiale.
 */
export type Scenario = {
	readonly id: string;
	readonly nom: string;
	/** Identifiants des gestes du catalogue (`data/gestes.yaml`), sans doublon. */
	readonly gestes: readonly string[];
};

/**
 * Simulation : situation initiale (DPE importé) et ses scénarios de travaux.
 *
 * Le diagnostic n'est pas stocké : il est récupéré à chaque ouverture depuis
 * l'observatoire DPE-Audit, à partir de `identifiant`.
 */
export type Simulation = {
	/** Source de la situation initiale. Seul le DPE est supporté. */
	readonly type: "dpe";
	/**
	 * Numéro du DPE tel qu'importé. `diagnostic.reference` ne convient pas :
	 * `schemas` normalise les références en minuscules.
	 */
	readonly identifiant: string;
	readonly nom: string;
	readonly scenarios: readonly Scenario[];
};

// --- Validation ---

/** Gestes inconnus du catalogue (retirés depuis) ignorés, doublons retirés. */
const GestesSchema = z
	.array(z.string())
	.transform((ids) =>
		[...new Set(ids)].filter((id) => catalogue.some((g) => g.id === id)),
	);

export const ScenarioSchema = z.object({
	id: z.string().min(1),
	nom: z.string().trim().min(1),
	gestes: GestesSchema,
});

export const SimulationSchema = z.object({
	type: z.literal("dpe"),
	identifiant: z
		.string()
		.regex(/^[A-Za-z0-9]{13}$/)
		.transform((numero) => numero.toUpperCase()),
	nom: z.string().trim().min(1),
	scenarios: z.array(ScenarioSchema),
});

// --- Simulation ---

export const createSimulation = (
	numero: string,
	diagnostic: Diagnostic,
): Simulation => ({
	type: "dpe",
	identifiant: numero,
	nom: formatAdresse(diagnostic.batiment.adresse),
	scenarios: [],
});

export const findScenario = (
	simulation: Simulation,
	id: string,
): Scenario | undefined => simulation.scenarios.find((s) => s.id === id);

export const addScenario = (
	simulation: Simulation,
	scenario: Scenario,
): Simulation => ({
	...simulation,
	scenarios: [...simulation.scenarios, scenario],
});

export const removeScenario = (
	simulation: Simulation,
	id: string,
): Simulation => ({
	...simulation,
	scenarios: simulation.scenarios.filter((s) => s.id !== id),
});

const updateScenario = (
	simulation: Simulation,
	id: string,
	update: (scenario: Scenario) => Scenario,
): Simulation => ({
	...simulation,
	scenarios: simulation.scenarios.map((s) => (s.id === id ? update(s) : s)),
});

export const renameScenario = (
	simulation: Simulation,
	id: string,
	nom: string,
): Simulation => updateScenario(simulation, id, (s) => ({ ...s, nom }));

export const setGestes = (
	simulation: Simulation,
	id: string,
	gestes: readonly string[],
): Simulation =>
	updateScenario(simulation, id, (s) => ({ ...s, gestes: [...new Set(gestes)] }));

/**
 * Nom disponible dans la simulation : `nom`, sinon `nom (2)`, `nom (3)`...
 */
export const nomDisponible = (simulation: Simulation, nom: string): string => {
	const noms = new Set(simulation.scenarios.map((s) => s.nom));
	if (!noms.has(nom)) return nom;
	let i = 2;
	while (noms.has(`${nom} (${i})`)) i++;
	return `${nom} (${i})`;
};

/**
 * Fusion d'une simulation importée dans une simulation existante de même
 * identifiant : les scénarios importés sont ajoutés, avec un nouvel
 * identifiant, et renommés si le nom est déjà pris.
 */
export const mergeSimulation = (
	simulation: Simulation,
	imported: Simulation,
): Simulation =>
	imported.scenarios.reduce(
		(acc, scenario) =>
			addScenario(acc, {
				...scenario,
				id: uuid(),
				nom: nomDisponible(acc, scenario.nom),
			}),
		simulation,
	);

// --- Scénario ---

export const createScenario = (
	nom: string,
	gestes: readonly string[] = [],
): Scenario => ({
	id: uuid(),
	nom,
	gestes: [...new Set(gestes)],
});

// --- Partage ---

/**
 * Encode une simulation pour une URL de partage (base64url d'un JSON UTF-8).
 * Le format est versionné (`v`) pour rester lisible après une évolution.
 */
export const encodeSimulation = (simulation: Simulation): string => {
	const json = JSON.stringify({ v: 1, ...simulation });
	const bytes = new TextEncoder().encode(json);
	const binary = Array.from(bytes, (b) => String.fromCharCode(b)).join("");
	return btoa(binary)
		.replace(/\+/g, "-")
		.replace(/\//g, "_")
		.replace(/=+$/, "");
};

const PartageSchema = SimulationSchema.extend({ v: z.literal(1) });

/**
 * Décode une simulation partagée. Donnée non fiable : `null` si elle est mal
 * formée ou non conforme.
 */
export const decodeSimulation = (data: string): Simulation | null => {
	try {
		const base64 = data.replace(/-/g, "+").replace(/_/g, "/");
		const binary = atob(base64);
		const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
		const json: unknown = JSON.parse(new TextDecoder().decode(bytes));
		const result = PartageSchema.safeParse(json);
		if (!result.success) return null;
		const { type, identifiant, nom, scenarios } = result.data;
		return { type, identifiant, nom, scenarios };
	} catch {
		return null;
	}
};
