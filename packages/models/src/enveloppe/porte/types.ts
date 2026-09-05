import * as z from "zod";
import {
	id,
	description,
	nombre_positif,
	non_applicable,
	annee_installation,
} from "../../common/types.js";
import { Mitoyennete, TypePose } from "../common/enums.js";
import { MateriauPorte, TypeVitrage } from "./enums.js";

/**
 * @see https://schemas.open-dpe.fr/enveloppe/porte#/$defs/position
 * (allOf `/enveloppe/paroi#/$defs/position`)
 */
export const PositionBase = z.object({
	surface: nombre_positif,
	mitoyennete: Mitoyennete,
	local_non_chauffe_id: id.nullable().default(null),
	paroi_id: id.nullable().default(null),
	presence_sas: z.boolean(),
	type_pose: TypePose,
});

export const PositionLocalNonChauffe = PositionBase.extend({
	mitoyennete: Mitoyennete.extract(["local_non_chauffe"]),
	local_non_chauffe_id: id,
});

export const PositionAutres = PositionBase.extend({
	mitoyennete: Mitoyennete.exclude(["local_non_chauffe"]),
	local_non_chauffe_id: non_applicable,
});

export const Position = z.union([PositionLocalNonChauffe, PositionAutres]);

export type Position = z.infer<typeof Position>;
export type PositionBase = z.infer<typeof PositionBase>;
export type PositionLocalNonChauffe = z.infer<typeof PositionLocalNonChauffe>;
export type PositionAutres = z.infer<typeof PositionAutres>;

/**
 * @see https://schemas.open-dpe.fr/enveloppe/porte#/$defs/menuiserie
 */
export const Menuiserie = z.object({
	largeur_dormant: nombre_positif.nullable().default(null),
	presence_joint: z.boolean().nullable().default(null),
	presence_retour_isolation: z.boolean().nullable().default(null),
});

export type Menuiserie = z.infer<typeof Menuiserie>;

export const Vitrage = z.object({
	surface: nombre_positif,
	type: TypeVitrage.nullable().default(null),
});

export type Vitrage = z.infer<typeof Vitrage>;

export const PorteData = z.object({
	sdep: z.number(),
	b: z.number(),
	dp: z.number(),
	u: z.number(),
});

export type PorteData = z.infer<typeof PorteData>;

/**
 * @see https://schemas.open-dpe.fr/enveloppe/porte
 * Pas de polymorphisme propre à la Porte — `position`/`vitrage` portent le
 * polymorphisme.
 */
export const Porte = z.object({
	id,
	description,
	isolation: z.boolean().nullable().default(null),
	materiau: MateriauPorte.nullable().default(null),
	annee_installation,
	u: nombre_positif.nullable().default(null),
	position: Position,
	menuiserie: Menuiserie,
	vitrage: Vitrage.nullable(),
});

export const PorteWithData = z.intersection(
	Porte,
	z.object({
		data: PorteData,
	}),
);

export type Porte = z.infer<typeof Porte>;
export type PorteWithData = z.infer<typeof PorteWithData>;
