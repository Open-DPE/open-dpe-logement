import * as z from "zod";
import { reference, description, inclinaison } from "../utils.js";

export const Orientation = z
	.enum({
		nord: "nord",
		sud: "sud",
		est: "est",
		ouest: "ouest",
		nord_est: "nord_est",
		sud_est: "sud_est",
		nord_ouest: "nord_ouest",
		sud_ouest: "sud_ouest",
	})
	.meta({ title: "Orientation" });

export type Orientation = z.infer<typeof Orientation>;

export const PanneauPhotovoltaiqueSchema = z
	.object({
		reference,
		description,
		inclinaison,
		orientation: Orientation,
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

export type PanneauPhotovoltaique = z.infer<typeof PanneauPhotovoltaiqueSchema>;
