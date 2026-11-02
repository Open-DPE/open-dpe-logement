import { UsageSolaire } from "./ecs.installation.js";
import { Bouclage } from "./ecs.systeme.js";

export type { Ecs } from "./ecs.js";
export type { Installation } from "./ecs.installation.js";
export type { Systeme } from "./ecs.systeme.js";

export type { UsageSolaire, Bouclage };

export const enums = {
	usage_solaire: UsageSolaire.enum,
	bouclage: Bouclage.enum,
};
