/**
 * API publique du moteur.
 *
 * Les données calculées se consultent règle par règle, sur une simulation
 * créée par `createContext` :
 *
 * ```ts
 * const simulation = createContext({ situation: diagnostic });
 * simulation.get("ventilation . installation", installation); // règle de facilitation
 * simulation.get("ventilation . installation . cef", installation);
 * rules["ventilation . installation . cef"]; // métadonnées
 * ```
 *
 * Toutes les règles sont exposées : leurs noms font partie de l'API publique.
 */
export { createContext, type EngineContext } from "./core/context.js";
export { registry as rules, type Registry } from "./rules/index.js";
export type { Context } from "./context.js";
export type { Rule, RuleDef, RuleMeta, Scope, Value } from "./rules/rule.js";
export { NonApplicable, isApplicable } from "./types.js";
export { Scenario } from "@open-dpe-logement/schemas/common";
