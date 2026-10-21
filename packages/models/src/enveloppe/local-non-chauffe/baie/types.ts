import * as z from "zod";
import { id, inclinaison, non_applicable } from "../../../common/types.js";
import { Mitoyennete, OrientationParoi } from "../../common/enums.js";
import { TypeVitrage, MateriauBaie } from "../../baie/enums.js";

export const PositionBase = z.object({
	surface: z.number().positive(),
	mitoyennete: Mitoyennete,
	orientation: OrientationParoi,
	inclinaison,
});

export const PositionVerticale = PositionBase.extend({
	inclinaison: inclinaison.min(1),
	orientation: OrientationParoi.exclude([OrientationParoi.enum.horizontale]),
});

export const PositionHorizontale = PositionBase.extend({
	inclinaison: z.literal(0),
	orientation: OrientationParoi.extract([OrientationParoi.enum.horizontale]),
});

export const Position = z.union([PositionVerticale, PositionHorizontale]);

export const BaieBase = z.object({
	id,
	description: z.string(),
	type_vitrage: TypeVitrage.nullable(),
	materiau_menuiserie: MateriauBaie.nullable(),
	rupteur_pont_thermique: z.boolean().nullable(),
	position: Position,
});

export const BaieVitree = BaieBase.extend({
	type_vitrage: TypeVitrage.extract([
		TypeVitrage.enum.brique_verre,
		TypeVitrage.enum.polycarbonate,
	]),
	materiau_menuiserie: non_applicable,
});

export const BaieAutre = BaieBase.extend({
	type_vitrage: TypeVitrage.extract([
		TypeVitrage.enum.simple_vitrage,
		TypeVitrage.enum.double_vitrage,
		TypeVitrage.enum.double_vitrage_fe,
		TypeVitrage.enum.triple_vitrage,
		TypeVitrage.enum.triple_vitrage_fe,
	]).nullable(),
});

export const Baie = z.union([BaieVitree, BaieAutre]);

export const BaiePerformance = z.intersection(
	Baie,
	z.object({
		data: z.object({
			aue: z.number(),
			aiu: z.number(),
			sst: z.number(),
			t: z.number(),
			isolation: z.boolean(),
		}),
	}),
);

export type Baie = z.infer<typeof Baie>;
export type BaiePerformance = z.infer<typeof BaiePerformance>;
export type BaieBase = z.infer<typeof BaieBase>;
export type BaieVitree = z.infer<typeof BaieVitree>;
export type BaieAutre = z.infer<typeof BaieAutre>;
export type Position = z.infer<typeof Position>;
export type PositionBase = z.infer<typeof PositionBase>;
export type PositionVerticale = z.infer<typeof PositionVerticale>;
export type PositionHorizontale = z.infer<typeof PositionHorizontale>;
