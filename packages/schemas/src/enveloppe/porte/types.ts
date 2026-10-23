import * as z from "zod";
import { id } from "../../common/types.js";
import { TypePose } from "../common/enums.js";
import { Position as _Position } from "../common/types.js";
import { MateriauPorte, TypeVitrage } from "./enums.js";

export const Position = z.intersection(
	z.object({
		paroi_id: id.nullable(),
		sas: z.boolean(),
		type_pose: TypePose,
	}),
	_Position,
);

export const Menuiserie = z.object({
	largeur_dormant: z.number().positive().nullable(),
	joint: z.boolean().nullable(),
	retour_isolation: z.boolean().nullable(),
});

export const Vitrage = z.object({
	surface: z.number().positive(),
	type: TypeVitrage.nullable(),
});

export const Porte = z.object({
	id,
	description: z.string(),
	isolation: z.boolean().nullable(),
	materiau: MateriauPorte.nullable(),
	annee_installation: z.number().int().nullable(),
	u: z.number().positive().nullable(),
	position: Position,
	menuiserie: Menuiserie,
	vitrage: Vitrage.nullable(),
});

export const PortePerformance = Porte.extend({
	data: z.object({
		sdep: z.number(),
		b: z.number(),
		u: z.number(),
		dp: z.number(),
		aiu: z.number().nullable(),
		isolation_aiu: z.boolean().nullable(),
	}),
});

export type Porte = z.infer<typeof Porte>;
export type PortePerformance = z.infer<typeof PortePerformance>;
export type Position = z.infer<typeof Position>;
export type Menuiserie = z.infer<typeof Menuiserie>;
export type Vitrage = z.infer<typeof Vitrage>;
