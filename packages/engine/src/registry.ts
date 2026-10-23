import type { Rule } from "./core.js";
import batiment from "./rules/batiment.js";
import chauffage from "./rules/chauffage/chauffage.js";
import climat from "./rules/climat.js";
import diagnostic from "./rules/diagnostic.js";
import eclairage from "./rules/eclairage.js";
import ecs from "./rules/ecs/ecs.js";
import enveloppe from "./rules/enveloppe/enveloppe.js";
import production from "./rules/production/production.js";
import refroidissement from "./rules/refroidissement/refroidissement.js";
import ventilation from "./rules/ventilation/ventilation.js";

/**
 * Règles par domaine (contrôle de non-collision des clés : tests/registry).
 * Type explicite pour la même raison que `Registry` (TS7056).
 */
export const domains: {
	batiment: typeof batiment;
	chauffage: typeof chauffage;
	climat: typeof climat;
	diagnostic: typeof diagnostic;
	eclairage: typeof eclairage;
	ecs: typeof ecs;
	enveloppe: typeof enveloppe;
	production: typeof production;
	refroidissement: typeof refroidissement;
	ventilation: typeof ventilation;
} = {
	batiment,
	chauffage,
	climat,
	diagnostic,
	eclairage,
	ecs,
	enveloppe,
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
export type Registry = typeof batiment &
	typeof chauffage &
	typeof climat &
	typeof diagnostic &
	typeof eclairage &
	typeof ecs &
	typeof enveloppe &
	typeof production &
	typeof refroidissement &
	typeof ventilation;

export const registry: Registry = {
	...batiment,
	...chauffage,
	...climat,
	...diagnostic,
	...eclairage,
	...ecs,
	...enveloppe,
	...production,
	...refroidissement,
	...ventilation,
} satisfies Record<string, Rule<any, any>>;
