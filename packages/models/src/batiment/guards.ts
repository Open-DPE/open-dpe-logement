import type { Batiment, Maison, Immeuble } from "./types.js";
import { TypeBatiment } from "./enums.js";

export function isMaison(value: Batiment): value is Maison {
	return value.type === TypeBatiment.enum.maison;
}

export function isImmeuble(value: Batiment): value is Immeuble {
	return value.type === TypeBatiment.enum.immeuble;
}
