import * as z from "zod";
import { PanneauPhotovoltaiqueSchema } from "./production.panneau-photovoltaique.js";

export const ProductionSchema = z
	.object({
		panneaux_photovoltaiques: z
			.array(PanneauPhotovoltaiqueSchema)
			.meta({ title: "Panneaux photovoltaïques" }),
	})
	.meta({ title: "Production" });

export type Production = z.infer<typeof ProductionSchema>;
