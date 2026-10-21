import * as z from "zod";

export const Type = z.enum({
	plancher_chauffant: "plancher_chauffant",
	plafond_chauffant: "plafond_chauffant",
	radiateur_monotube: "radiateur_monotube",
	radiateur_bitube: "radiateur_bitube",
	radiateur: "radiateur",
	autres: "autres",
});

export type Type = z.infer<typeof Type>;
