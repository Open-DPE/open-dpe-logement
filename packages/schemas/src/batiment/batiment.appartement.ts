import * as z from "zod";
import { type EnumValues, parseSchema } from "../utils.js";
import { reference, description } from "../common/common.js";

export const Typologie = {
	T1: "T1",
	T2: "T2",
	T3: "T3",
	T4: "T4",
	T5: "T5",
	T6: "T6",
	T7: "T7",
} as const;

export type Typologie = EnumValues<typeof Typologie>;

export const Position = {
	rdc: "rdc",
	etage_intermediaire: "etage_intermediaire",
	dernier_etage: "dernier_etage",
} as const;

export type Position = EnumValues<typeof Position>;

export const AppartementDto = z
	.object({
		reference,
		description,
		position: z.enum(Position).meta({ title: "Position" }),
		typologie: z.enum(Typologie).meta({ title: "Typologie" }),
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

export type AppartementDto = z.infer<typeof AppartementDto>;
export type Appartement = AppartementDto;

/**
 * Valide un appartement visité.
 * @throws {ValidationError}
 */
export const parseAppartementDto = (val: unknown): AppartementDto =>
	parseSchema(val, AppartementDto);
