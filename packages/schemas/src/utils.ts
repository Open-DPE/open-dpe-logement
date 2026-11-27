import * as z from "zod";
import { ValidationError } from "./errors.js";

export type Override<Type, NewType> = Omit<Type, keyof NewType> & NewType;

export type EnumValues<T> = T[keyof T];

export const parseSchema = <T>(val: unknown, schema: z.ZodType<T>): T => {
	const parsed = schema.safeParse(val);
	if (!parsed.success) throw new ValidationError(parsed.error);
	return parsed.data;
};
