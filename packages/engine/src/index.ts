import type { diagnostic } from "@open-dpe-logement/schemas";
import { Scenario } from "./types/index.js";
import {
	createTableRepository,
	load as loadTables,
	type TableRepository,
} from "./tables/index.js";
import { createContext, type EngineContext } from "./core/context.js";

export type { Context, Rule, Scope, Value } from "./core.js";
export type { EngineContext } from "./core/context.js";

// API provisoire : remplacée par `createEngine()` à l'étape suivante.
class Engine {
	private tableRepository: TableRepository | null = null;

	/** Charge les tables de valeurs forfaitaires (une seule fois). */
	async init(): Promise<void> {
		this.tableRepository ??= createTableRepository(await loadTables());
	}

	/**
	 * Contexte d'évaluation d'un diagnostic : les règles sont évaluées à la
	 * demande (`context.get("batiment . surface reference")`).
	 */
	contexte(
		situation: diagnostic.Diagnostic,
		scenario: Scenario = Scenario.conventionnel,
	): EngineContext {
		if (!this.tableRepository) {
			throw new Error("Appeler init() au préalable.");
		}
		return createContext({
			situation,
			scenario,
			tableRepository: this.tableRepository,
		});
	}
}

export const engine = new Engine();
