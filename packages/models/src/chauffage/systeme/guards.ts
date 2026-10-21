import { TypeChauffage } from "../enums.js";
import { TypeDistribution } from "./enums.js";
import type {
	Systeme,
	SystemeCentral,
	SystemeDivise,
	Reseau,
	ReseauHydraulique,
	ReseauAeraulique,
} from "./types.js";

export function isSystemeCentral(value: Systeme): value is SystemeCentral {
	return value.type === TypeChauffage.enum.central;
}

export function isSystemeDivise(value: Systeme): value is SystemeDivise {
	return value.type === TypeChauffage.enum.divise;
}

export function isReseauHydraulique(value: Reseau): value is ReseauHydraulique {
	return value.type_distribution === TypeDistribution.enum.hydraulique;
}

export function isReseauAeraulique(value: Reseau): value is ReseauAeraulique {
	return value.type_distribution === TypeDistribution.enum.aeraulique;
}
