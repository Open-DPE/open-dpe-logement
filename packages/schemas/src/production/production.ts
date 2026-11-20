import * as z from "zod";
import type { Context } from "../context.js";
import { checkReferences } from "../issues.js";
import { PanneauPhotovoltaiqueSchema } from "./production.panneau-photovoltaique.js";

export const ProductionSchema = z
	.object({
		panneaux_photovoltaiques: z
			.array(PanneauPhotovoltaiqueSchema)
			.meta({ title: "Panneaux photovoltaïques" }),
	})
	.meta({ title: "Production" });

export type ProductionSchema = z.infer<typeof ProductionSchema>;

export type Production = ProductionSchema;

/**
 * Règles :
 * - Unicité des références des panneaux photovoltaïques
 */
export const parseProduction = (
	val: ProductionSchema,
	ctx: Context,
): Production => {
	const { issues, path } = ctx;

	checkReferences({
		entities: val.panneaux_photovoltaiques,
		issues,
		path: [...path, "panneaux_photovoltaiques"],
	});

	return val;
};
