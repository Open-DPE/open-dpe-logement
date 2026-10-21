import * as z from "zod";

export const TypeChauffage = z.enum({
	central: "central",
	divise: "divise",
});

export type TypeChauffage = z.infer<typeof TypeChauffage>;

export const TypeEmission = z.enum({
	radiateur: "radiateur",
	air_souffle: "air_souffle",
	plancher_chauffant: "plancher_chauffant",
	plafond_chauffant: "plafond_chauffant",
});

export type TypeEmission = z.infer<typeof TypeEmission>;

export const TemperatureDistribution = z.enum({
	basse: "basse",
	moyenne: "moyenne",
	haute: "haute",
});

export type TemperatureDistribution = z.infer<typeof TemperatureDistribution>;
