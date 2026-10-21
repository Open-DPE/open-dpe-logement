import * as z from "zod";

export const EclairagePerformance = z.object({
	cecl: z.number(),
	nhecl: z.number(),
});
