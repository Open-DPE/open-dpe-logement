import * as z from "zod";

export const Orientation = z.enum({
	nord: "nord",
	sud: "sud",
	est: "est",
	ouest: "ouest",
	nord_est: "nord_est",
	sud_est: "sud_est",
	nord_ouest: "nord_ouest",
	sud_ouest: "sud_ouest",
});

export type Orientation = z.infer<typeof Orientation>;

export const OrientationCardinale = Orientation.extract([
	"nord",
	"sud",
	"est",
	"ouest",
]);

export type OrientationCardinale = z.infer<typeof OrientationCardinale>;

export const Usage = z.enum({
	chauffage: "chauffage",
	ecs: "ecs",
	refroidissement: "refroidissement",
	eclairage: "eclairage",
	auxiliaires: "auxiliaires",
});

export type Usage = z.infer<typeof Usage>;

export const Energie = z.enum({
	electricite_renouvelable: "electricite_renouvelable",
	electricite: "electricite",
	gaz_naturel: "gaz_naturel",
	gpl: "gpl",
	fioul: "fioul",
	bois_buche: "bois_buche",
	bois_plaquette: "bois_plaquette",
	bois_granule: "bois_granule",
	charbon: "charbon",
	reseau_chaleur: "reseau_chaleur",
	reseau_froid: "reseau_froid",
});

export type Energie = z.infer<typeof Energie>;

export const Mois = z.enum({
	janvier: "janvier",
	fevrier: "fevrier",
	mars: "mars",
	avril: "avril",
	mai: "mai",
	juin: "juin",
	juillet: "juillet",
	aout: "aout",
	septembre: "septembre",
	octobre: "octobre",
	novembre: "novembre",
	decembre: "decembre",
});

export type Mois = z.infer<typeof Mois>;

export const Scenario = z.enum({
	conventionnel: "conventionnel",
	depensier: "depensier",
});

export type Scenario = z.infer<typeof Scenario>;

export const ZoneClimatique = z.enum({
	H1a: "H1a",
	H1b: "H1b",
	H1c: "H1c",
	H2a: "H2a",
	H2b: "H2b",
	H2c: "H2c",
	H2d: "H2d",
	H3: "H3",
});

export type ZoneClimatique = z.infer<typeof ZoneClimatique>;
