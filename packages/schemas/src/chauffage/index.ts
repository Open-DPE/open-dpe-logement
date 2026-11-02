import { TemperatureDistribution } from "./chauffage.emetteur.js";
import { UsageSolaire } from "./chauffage.installation.js";
import { TypeProgrammation, TypeDistribution } from "./chauffage.systeme.js";

export type { Chauffage } from "./chauffage.js";

export type { Cascade } from "./chauffage.cascade.js";

export type { Emetteur } from "./chauffage.emetteur.js";

export type { Installation } from "./chauffage.installation.js";

export {
	type Systeme,
	type SystemeCentral,
	type SystemeDivise,
	type Emission,
	isSystemeCentral,
	isSystemeDivise,
} from "./chauffage.systeme.js";

export type {
	TemperatureDistribution,
	UsageSolaire,
	TypeProgrammation,
	TypeDistribution,
};

export const enums = {
	temperature_distribution: TemperatureDistribution.enum,
	usage_solaire: UsageSolaire.enum,
	type_programmation: TypeProgrammation.enum,
	type_distribution: TypeDistribution.enum,
};
