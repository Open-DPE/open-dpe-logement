import * as z from "zod";

export const UsageSolaire = z.enum({
	chauffage: "chauffage",
	chauffage_ecs: "chauffage_ecs",
});

export type UsageSolaire = z.infer<typeof UsageSolaire>;

export const Configuration = z.enum({
	central: "central",
	divise: "divise",
	mixte: "mixte",
});

export type Configuration = z.infer<typeof Configuration>;
