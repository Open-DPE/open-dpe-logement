import { TypeGenerateur } from "./enums.js";
import type { Generateur, Pac, Climatiseur, ReseauFroid } from "./types.js";

export function isPac(value: Generateur): value is Pac {
	return (
		value.type === TypeGenerateur.enum.pac_air_air ||
		value.type === TypeGenerateur.enum.pac_air_eau ||
		value.type === TypeGenerateur.enum.pac_eau_eau ||
		value.type === TypeGenerateur.enum.pac_eau_glycolee_eau ||
		value.type === TypeGenerateur.enum.pac_geothermique ||
		value.type === TypeGenerateur.enum.autre_systeme_thermodynamique
	);
}

export function isClimatiseur(value: Generateur): value is Climatiseur {
	return value.type === TypeGenerateur.enum.autre;
}

export function isReseauFroid(value: Generateur): value is ReseauFroid {
	return value.type === TypeGenerateur.enum.reseau_froid;
}
