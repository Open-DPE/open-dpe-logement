import * as z from "zod";
import { type EnumValues, parseSchema } from "../utils.js";
import { reference, description, inclinaison } from "../common/common.js";

export const Orientation = {
	nord: "nord",
	sud: "sud",
	est: "est",
	ouest: "ouest",
	nord_est: "nord_est",
	sud_est: "sud_est",
	nord_ouest: "nord_ouest",
	sud_ouest: "sud_ouest",
} as const;

export type Orientation = EnumValues<typeof Orientation>;

export const PanneauPhotovoltaiqueDto = z
	.object({
		reference,
		description,
		inclinaison,
		orientation: z.enum(Orientation).meta({ title: "Orientation" }),
		modules: z
			.number()
			.int()
			.gte(1)
			.lte(1000)
			.meta({ title: "Nombre de modules" }),
		surface: z
			.number()
			.positive()
			.nullable()
			.meta({ title: "Surface", unit: "m²" }),
		installation_collective: z
			.boolean()
			.meta({ title: "Installation collective" }),
	})
	.meta({ title: "Panneau Photovoltaique" });

export type PanneauPhotovoltaiqueDto = z.infer<typeof PanneauPhotovoltaiqueDto>;

export type PanneauPhotovoltaique = PanneauPhotovoltaiqueDto;

/**
 * Valide un panneau photovoltaïque.
 * @throws {ValidationError}
 */
export const parsePanneauPhotovoltaiqueDto = (
	val: unknown,
): PanneauPhotovoltaiqueDto => parseSchema(val, PanneauPhotovoltaiqueDto);
