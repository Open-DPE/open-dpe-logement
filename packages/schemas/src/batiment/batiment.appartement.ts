import * as z from "zod";
import { description } from "../utils.js";

export const Typologie = z
	.enum({
		T1: "T1",
		T2: "T2",
		T3: "T3",
		T4: "T4",
		T5: "T5",
		T6: "T6",
		T7: "T7",
	})
	.meta({ title: "Typologie" });

export type Typologie = z.infer<typeof Typologie>;

export const Position = z
	.enum({
		rdc: "rdc",
		etage_intermediaire: "etage_intermediaire",
		dernier_etage: "dernier_etage",
	})
	.meta({ title: "Position" });

export type Position = z.infer<typeof Position>;

export const Appartement = z
	.object({
		description,
		position: Position,
		typologie: Typologie,
		surface_habitable: z
			.number()
			.positive()
			.meta({ title: "Surface habitable", unit: "m²" }),
		hauteur_sous_plafond: z
			.number()
			.positive()
			.meta({ title: "Hauteur sous plafond", unit: "m" }),
	})
	.meta({ title: "Appartement" });

export type Appartement = z.infer<typeof Appartement>;
