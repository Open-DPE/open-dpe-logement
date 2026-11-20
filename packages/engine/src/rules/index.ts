import type { Rule } from "../context.js";
import common from "./common/index.js";
import chauffage from "./chauffage/index.js";
import climat from "./climat/index.js";
import diagnostic from "./diagnostic/index.js";
import eclairage from "./eclairage/index.js";
import ecs from "./ecs/index.js";
import enveloppe from "./enveloppe/index.js";
import generateur from "./generateur/index.js";
import production from "./production/index.js";
import refroidissement from "./refroidissement/index.js";
import ventilation from "./ventilation/index.js";

/**
 * Règles par domaine (contrôle de non-collision des clés : tests/registry).
 * Type explicite pour la même raison que `Registry` (TS7056).
 */
export const domains: {
	common: typeof common;
	chauffage: typeof chauffage;
	climat: typeof climat;
	diagnostic: typeof diagnostic;
	eclairage: typeof eclairage;
	ecs: typeof ecs;
	enveloppe: typeof enveloppe;
	generateur: typeof generateur;
	production: typeof production;
	refroidissement: typeof refroidissement;
	ventilation: typeof ventilation;
} = {
	common,
	chauffage,
	climat,
	diagnostic,
	eclairage,
	ecs,
	enveloppe,
	generateur,
	production,
	refroidissement,
	ventilation,
};

/**
 * Type explicite, intersection des domaines : le type inféré du registre
 * (union aplatie de toutes les règles) dépasse la taille que le compilateur
 * accepte d'écrire dans les déclarations (TS7056), alors que chaque domaine
 * est référencé par son nom.
 *
 * Une même clé déclarée dans deux domaines rendrait l'intersection
 * incohérente (la dernière valeur l'emporte dans le registre) : les tests
 * vérifient l'absence de collision.
 */
export type Registry = typeof common &
	typeof chauffage &
	typeof climat &
	typeof diagnostic &
	typeof eclairage &
	typeof ecs &
	typeof enveloppe &
	typeof generateur &
	typeof production &
	typeof refroidissement &
	typeof ventilation;

export const registry: Registry = {
	...common,
	...chauffage,
	...climat,
	...diagnostic,
	...eclairage,
	...ecs,
	...enveloppe,
	...generateur,
	...production,
	...refroidissement,
	...ventilation,
} satisfies Record<string, Rule<any, any>>;
