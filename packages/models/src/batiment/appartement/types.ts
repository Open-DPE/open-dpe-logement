import * as z from "zod";
import { id } from "../../common/types.js";
import { PositionAppartement, TypologieAppartement } from "./enums.js";

export const Appartement = z.object({
	id,
	description: z.string(),
	surface_habitable: z.number().positive(),
	hauteur_sous_plafond: z.number().positive(),
	position: PositionAppartement,
	typologie: TypologieAppartement,
});

export type Appartement = z.infer<typeof Appartement>;
