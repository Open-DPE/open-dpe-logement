import * as z from "zod";
import { type Context, checkUniqueReferences } from "../parser.js";
import { PanneauPhotovoltaiqueDto } from "./production.panneau-photovoltaique.js";

export const ProductionDto = z
	.object({
		panneaux_photovoltaiques: z
			.array(PanneauPhotovoltaiqueDto)
			.meta({ title: "Panneaux photovoltaïques" }),
	})
	.meta({ title: "Production" });

export type ProductionDto = z.infer<typeof ProductionDto>;
export type Production = ProductionDto;

/**
 * @assert références des panneaux photovoltaïques uniques
 */
export const parseProduction = (
	val: ProductionDto,
	ctx: Context,
): Production => {
	checkUniqueReferences(val.panneaux_photovoltaiques, {
		...ctx,
		path: [...ctx.path, "panneaux_photovoltaiques"],
	});

	return val;
};
