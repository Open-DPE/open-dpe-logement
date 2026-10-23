import * as z from "zod";

export const Usage = z.enum({
	chauffage: "chauffage",
	refroidissement: "refroidissement",
	ecs: "ecs",
	eclairage: "eclairage",
	auxiliaires_ventilation: "auxiliaires_ventilation",
	auxiliaires_distribution: "auxiliaires_distribution",
	autres: "autres",
});

export type Usage = z.infer<typeof Usage>;
