import * as z from "zod";

import { type EnumValues } from "../utils.js";

export const Mois = {
	janvier: "01",
	fevrier: "02",
	mars: "03",
	avril: "04",
	mai: "05",
	juin: "06",
	juillet: "07",
	aout: "08",
	septembre: "09",
	octobre: "10",
	novembre: "11",
	decembre: "12",
} as const;

export type Mois = EnumValues<typeof Mois>;

export const Scenario = {
	conventionnel: "conventionnel",
	depensier: "depensier",
} as const;

export type Scenario = EnumValues<typeof Scenario>;

export const Usage = {
	chauffage: "chauffage",
	ecs: "ecs",
	refroidissement: "refroidissement",
	eclairage: "eclairage",
	auxiliaires: "auxiliaires",
} as const;

export type Usage = EnumValues<typeof Usage>;

export const UsageElectricite = {
	chauffage: "chauffage",
	refroidissement: "refroidissement",
	ecs: "ecs",
	eclairage: "eclairage",
	auxiliaires_ventilation: "auxiliaires_ventilation",
	auxiliaires_distribution: "auxiliaires_distribution",
	autres: "autres",
} as const;

export type UsageElectricite = EnumValues<typeof UsageElectricite>;

export const Energie = {
	electricite_renouvelable: "electricite_renouvelable",
	electricite: "electricite",
	gaz_naturel: "gaz_naturel",
	gpl: "gpl",
	fioul: "fioul",
	bois_buche: "bois_buche",
	bois_plaquette: "bois_plaquette",
	bois_granule: "bois_granule",
	charbon: "charbon",
	reseau_urbain: "reseau_urbain",
} as const;

export type Energie = EnumValues<typeof Energie>;

export const ZoneClimatique = {
	H1a: "H1a",
	H1b: "H1b",
	H1c: "H1c",
	H2a: "H2a",
	H2b: "H2b",
	H2c: "H2c",
	H2d: "H2d",
	H3: "H3",
} as const;

export type ZoneClimatique = EnumValues<typeof ZoneClimatique>;

export const reference = z
	.string()
	.trim()
	.toLowerCase()
	.min(1)
	.meta({ title: "Référence" })
	.transform((val) => val.replace(/\s+/g, " "));

export const description = z.string().meta({ title: "Description" });

export const inclinaison = z
	.number()
	.int()
	.gte(0)
	.lte(90)
	.meta({ title: "Inclinaison", unit: "°" });

export const annee = z.number().int();
