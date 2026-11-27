import * as z from "zod";
import { parseSchema } from "../utils.js";
import { checkUniqueReferences } from "../parser.js";
import { PanneauPhotovoltaiqueDto } from "./production.panneau-photovoltaique.js";

export const ProductionDto = z
	.object({
		panneaux_photovoltaiques: z
			.array(PanneauPhotovoltaiqueDto)
			.superRefine(checkUniqueReferences)
			.meta({
				title: "Panneaux photovoltaïques",
				description: "Références des panneaux photovoltaïques uniques",
			}),
	})
	.meta({ title: "Production" });

export type ProductionDto = z.infer<typeof ProductionDto>;
export type Production = ProductionDto;

// Aucune règle ne dépend du reste du diagnostic.
export const parseProduction = (val: ProductionDto): Production => val;

/**
 * Valide la production d'énergie.
 * @throws {ValidationError}
 */
export const parseProductionDto = (val: unknown): ProductionDto =>
	parseSchema(val, ProductionDto);
