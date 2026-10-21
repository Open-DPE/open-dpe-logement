import * as z from "zod";
import { Consommation } from "../common/types.js";
import { Installation, InstallationPerformance } from "./installation/types.js";

export const Ventilation = z.object({
	installations: z.array(Installation).min(1),
});

export const VentilationPerformance = Ventilation.extend({
	installations: z.array(InstallationPerformance).min(1),
	data: z.object({
		consommations: z.array(Consommation),
		caux: z.number(),
		hvent: z.number(),
		surface: z.number(),
		qvarep_conv: z.number(),
		qvasouf_conv: z.number(),
		smea_conv: z.number(),
	}),
});

export type Ventilation = z.infer<typeof Ventilation>;
export type VentilationPerformance = z.infer<typeof VentilationPerformance>;
