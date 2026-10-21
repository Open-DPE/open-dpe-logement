import { Energie } from "./enums.js";

export function isEnergieGaz(
	value: Energie,
): value is typeof Energie.enum.gaz_naturel | typeof Energie.enum.gpl {
	return value === Energie.enum.gaz_naturel || value === Energie.enum.gpl;
}

export function isEnergieCombustion(
	value: Energie,
): value is
	| typeof Energie.enum.gaz_naturel
	| typeof Energie.enum.gpl
	| typeof Energie.enum.fioul
	| typeof Energie.enum.charbon
	| typeof Energie.enum.bois_buche
	| typeof Energie.enum.bois_plaquette
	| typeof Energie.enum.bois_granule {
	return (
		value === Energie.enum.gaz_naturel ||
		value === Energie.enum.gpl ||
		value === Energie.enum.fioul ||
		value === Energie.enum.charbon ||
		value === Energie.enum.bois_buche ||
		value === Energie.enum.bois_plaquette ||
		value === Energie.enum.bois_granule
	);
}

export function isEnergieBois(
	value: Energie,
): value is
	| typeof Energie.enum.bois_buche
	| typeof Energie.enum.bois_plaquette
	| typeof Energie.enum.bois_granule {
	return (
		value === Energie.enum.bois_buche ||
		value === Energie.enum.bois_plaquette ||
		value === Energie.enum.bois_granule
	);
}
