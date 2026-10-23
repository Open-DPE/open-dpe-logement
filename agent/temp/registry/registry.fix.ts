import type { Rule } from "../../../packages/engine/src/core.js";
import batiment from "../../../packages/engine/src/rules/batiment.js";
import chauffage from "../../../packages/engine/src/rules/chauffage/chauffage.js";
import climat from "../../../packages/engine/src/rules/climat.js";
import common from "../../../packages/engine/src/rules/common.js";
import diagnostic from "../../../packages/engine/src/rules/diagnostic.js";
import eclairage from "../../../packages/engine/src/rules/eclairage.js";
import ecs from "../../../packages/engine/src/rules/ecs/ecs.js";
import enveloppe from "../../../packages/engine/src/rules/enveloppe/enveloppe.js";
import production from "../../../packages/engine/src/rules/production/production.js";
import refroidissement from "../../../packages/engine/src/rules/refroidissement/refroidissement.js";
import ventilation from "../../../packages/engine/src/rules/ventilation/ventilation.js";

export type Registry = typeof batiment &
	typeof chauffage &
	typeof climat &
	typeof common &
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
	...common,
	...diagnostic,
	...eclairage,
	...ecs,
	...enveloppe,
	...production,
	...refroidissement,
	...ventilation,
} satisfies Record<string, Rule<any, any>>;
