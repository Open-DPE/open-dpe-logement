import * as z from "zod";
import { id, non_applicable } from "../../common/types.js";
import { Mitoyennete, TypeIsolation } from "./enums.js";

export const PositionBase = z.object({
	surface: z.number().positive(),
	mitoyennete: Mitoyennete,
	local_non_chauffe_id: id.nullable(),
});

export const PositionLocalNonChauffe = PositionBase.extend({
	mitoyennete: Mitoyennete.extract([Mitoyennete.enum.local_non_chauffe]),
	local_non_chauffe_id: id,
});

export const PositionAutres = PositionBase.extend({
	mitoyennete: Mitoyennete.exclude([Mitoyennete.enum.local_non_chauffe]),
	local_non_chauffe_id: non_applicable,
});

export const Position = z.union([PositionLocalNonChauffe, PositionAutres]);

export type Position = z.infer<typeof Position>;
export type PositionBase = z.infer<typeof PositionBase>;
export type PositionLocalNonChauffe = z.infer<typeof PositionLocalNonChauffe>;
export type PositionAutres = z.infer<typeof PositionAutres>;

export const IsolationBase = z.object({
	etat: z.boolean().nullable(),
	type: TypeIsolation.nullable(),
	annee_installation: z.number().int().nullable(),
	epaisseur: z.number().positive().nullable(),
	resistance_thermique: z.number().positive().nullable(),
});

export const SansIsolation = IsolationBase.extend({
	etat: z.literal(false),
	type: non_applicable,
	annee_installation: non_applicable,
	epaisseur: non_applicable,
	resistance_thermique: non_applicable,
});

export const IsolationInconnue = IsolationBase.extend({
	etat: z.null(),
	type: non_applicable,
	annee_installation: non_applicable,
	epaisseur: non_applicable,
	resistance_thermique: non_applicable,
});

export const TypeIsolationInconnue = IsolationBase.extend({
	etat: z.literal(true),
	type: z.null(),
	annee_installation: non_applicable,
	epaisseur: non_applicable,
	resistance_thermique: non_applicable,
});

export const IsolationConnue = IsolationBase.extend({
	etat: z.literal(true),
	type: TypeIsolation,
});

export const Isolation = z.union([
	SansIsolation,
	IsolationInconnue,
	TypeIsolationInconnue,
	IsolationConnue,
]);

export type Isolation = z.infer<typeof Isolation>;
export type IsolationBase = z.infer<typeof IsolationBase>;
export type SansIsolation = z.infer<typeof SansIsolation>;
export type IsolationInconnue = z.infer<typeof IsolationInconnue>;
export type TypeIsolationInconnue = z.infer<typeof TypeIsolationInconnue>;
export type IsolationConnue = z.infer<typeof IsolationConnue>;
