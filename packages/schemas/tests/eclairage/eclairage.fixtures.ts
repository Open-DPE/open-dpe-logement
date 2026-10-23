import type * as z from "zod";
import type { EclairagePerformance } from "../../src/eclairage/types.js";

// `src/eclairage` n'exporte pas de type inféré : on le dérive du schéma.
export const ECLAIRAGE_PERFORMANCE: z.infer<typeof EclairagePerformance> = {
	cecl: 150,
	nhecl: 1500,
};
