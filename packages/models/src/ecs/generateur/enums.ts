import * as z from "zod";
import { Energie } from "../../common/enums.js";

export const Type = z.enum({
	chauffe_eau: "chauffe_eau",
	chaudiere: "chaudiere",
	cet_air_ambiant: "cet_air_ambiant",
	cet_air_exterieur: "cet_air_exterieur",
	cet_air_extrait: "cet_air_extrait",
	pac_air_eau: "pac_air_eau",
	pac_eau_eau: "pac_eau_eau",
	pac_eau_glycolee_eau: "pac_eau_glycolee_eau",
	pac_geothermique: "pac_geothermique",
	poele_bouilleur: "poele_bouilleur",
	reseau_chaleur: "reseau_chaleur",
});

export type Type = z.infer<typeof Type>;

export const Label = z.enum({
	ne_performance_a: "ne_performance_a",
	ne_performance_b: "ne_performance_b",
	ne_performance_c: "ne_performance_c",
});

export type Label = z.infer<typeof Label>;

export const ModeCombustion = z.enum({
	standard: "standard",
	basse_temperature: "basse_temperature",
	condensation: "condensation",
});

export type ModeCombustion = z.infer<typeof ModeCombustion>;

export const EnergieEcs = Energie.extract([
	Energie.enum.electricite,
	Energie.enum.gaz_naturel,
	Energie.enum.gpl,
	Energie.enum.fioul,
	Energie.enum.bois_buche,
	Energie.enum.bois_plaquette,
	Energie.enum.bois_granule,
	Energie.enum.charbon,
	Energie.enum.reseau_chaleur,
]);

export type EnergieEcs = z.infer<typeof EnergieEcs>;

export const Bienergie = Energie.extract([
	Energie.enum.gaz_naturel,
	Energie.enum.gpl,
	Energie.enum.fioul,
	Energie.enum.bois_buche,
	Energie.enum.bois_plaquette,
	Energie.enum.bois_granule,
]);

export type Bienergie = z.infer<typeof Bienergie>;
