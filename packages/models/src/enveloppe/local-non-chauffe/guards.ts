import { TypeLocalNonChauffe } from "./enums.js";
import type {
	LocalNonChauffe,
	EspaceTamponSolarise,
	LocalNonChauffeAutre,
} from "./types.js";

export function isEspaceTamponSolarise(
	value: LocalNonChauffe,
): value is EspaceTamponSolarise {
	return value.type === TypeLocalNonChauffe.enum.espace_tampon_solarise;
}

export function isLocalNonChauffeAutre(
	value: LocalNonChauffe,
): value is LocalNonChauffeAutre {
	return value.type !== TypeLocalNonChauffe.enum.espace_tampon_solarise;
}
