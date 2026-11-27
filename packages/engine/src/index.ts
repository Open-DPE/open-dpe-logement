/**
 * API publique du moteur.
 *
 * Les données calculées se consultent règle par règle, sur une simulation
 * créée par `createContext` :
 *
 * ```ts
 * const simulation = createContext(diagnostic);
 * simulation.evalue("ventilation . installation . cef", installation);
 * if (simulation.applicable("ventilation . installation . pvent moy", installation))
 *   simulation.evalue("ventilation . installation . pvent moy", installation);
 * rules["ventilation . installation . cef"]; // métadonnées
 * ```
 *
 * Toutes les règles sont exposées : leurs noms font partie de l'API publique.
 */
export { Scenario } from "@open-dpe-logement/schemas/common";
export { createContext } from "./core/context.js";
export { registry as rules, type Registry } from "./rules/index.js";
export type { Context } from "./context.js";
export type { Rule, RuleDef, RuleMeta, Scope } from "./rules/rule.js";
