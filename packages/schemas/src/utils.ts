import * as z from "zod";

export type Override<Type, NewType> = Omit<Type, keyof NewType> & NewType;

export const reference = z
	.string()
	.trim()
	.toLowerCase()
	.min(1)
	.meta({ title: "Référence" })
	.transform((val) => val.replace(/\s+/g, " "));

export const description = z.string().meta({ title: "Description" });

export const inclinaison = z
	.number()
	.int()
	.gte(0)
	.max(90)
	.meta({ title: "Inclinaison", unit: "°" });

export const annee = z.number().int().lte(new Date().getFullYear());
