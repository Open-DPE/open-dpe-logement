import * as z from "zod";
import { id, inclinaison, non_applicable } from "../../common/types.js";
import { Masque } from "../masque/types.js";
import { OrientationParoi, TypePose } from "../common/enums.js";

import {
	Position as _Position,
	PositionBase as _PositionBase,
} from "../common/types.js";

import {
	TypeBaie,
	TypeFermeture,
	TypeVitrage,
	NatureLameAir,
	TypeSurvitrage,
	MateriauBaie,
} from "./enums.js";

export const PositionBase = _PositionBase.extend({
	paroi_id: id.nullable(),
	baie_id: id.nullable(),
	type_pose: TypePose,
	inclinaison,
	orientation: OrientationParoi,
	masques: z.array(Masque),
});

export const PositionVerticale = z.intersection(
	PositionBase.extend({
		inclinaison: inclinaison.positive(),
		orientation: OrientationParoi.exclude([OrientationParoi.enum.horizontale]),
	}),
	_Position,
);

export const PositionHorizontale = z.intersection(
	PositionBase.extend({
		inclinaison: z.literal(0),
		orientation: OrientationParoi.extract([OrientationParoi.enum.horizontale]),
	}),
	_Position,
);

export const Position = z.union([PositionVerticale, PositionHorizontale]);

export const Menuiserie = z.object({
	materiau: MateriauBaie.nullable(),
	largeur_dormant: z.number().positive().nullable(),
	soubassement: z.boolean(),
	joint: z.boolean().nullable(),
	retour_isolation: z.boolean().nullable(),
	rupteur_pont_thermique: z.boolean().nullable(),
});

export const VitrageBase = z.object({
	type: TypeVitrage.nullable(),
	nature_lame: NatureLameAir.nullable(),
	epaisseur_lame: z.number().positive().nullable(),
});

export const VitrageSimple = VitrageBase.extend({
	type: TypeVitrage.extract([TypeVitrage.enum.simple_vitrage]),
	nature_lame: non_applicable,
	epaisseur_lame: non_applicable,
});

export const VitrageComplexe = VitrageBase.extend({
	type: TypeVitrage.extract([
		TypeVitrage.enum.double_vitrage,
		TypeVitrage.enum.double_vitrage_fe,
		TypeVitrage.enum.triple_vitrage,
		TypeVitrage.enum.triple_vitrage_fe,
	]),
});

export const VitrageBriqueVerre = VitrageBase.extend({
	type: TypeVitrage.extract([TypeVitrage.enum.brique_verre]),
	nature_lame: non_applicable,
	epaisseur_lame: non_applicable,
});

export const VitragePolycarbonate = VitrageBase.extend({
	type: TypeVitrage.extract([TypeVitrage.enum.polycarbonate]),
	nature_lame: non_applicable,
	epaisseur_lame: non_applicable,
});

export const VitrageInconnu = VitrageBase.extend({
	type: non_applicable,
	nature_lame: non_applicable,
	epaisseur_lame: non_applicable,
});

export const VitrageFenetre = z.union([
	VitrageSimple,
	VitrageComplexe,
	VitrageInconnu,
]);

export const Vitrage = z.union([
	VitrageSimple,
	VitrageComplexe,
	VitrageBriqueVerre,
	VitragePolycarbonate,
	VitrageInconnu,
]);

export const Survitrage = z.object({
	type: TypeSurvitrage.nullable(),
	epaisseur_lame: z.number().positive().nullable(),
});

export const BaieBase = z.object({
	id,
	description: z.string(),
	type: TypeBaie,
	protection_solaire: z.boolean(),
	type_fermeture: TypeFermeture,
	annee_installation: z.number().int().nullable(),
	ug: z.number().positive().nullable(),
	uw: z.number().positive().nullable(),
	u: z.number().positive().nullable(),
	sw: z.number().positive().lte(1).nullable(),
	position: Position,
	menuiserie: z.union([Menuiserie, non_applicable]),
	vitrage: Vitrage,
	survitrage: Survitrage.nullable(),
});

export const BaieBriqueVerre = BaieBase.extend({
	type: TypeBaie.extract([
		TypeBaie.enum.brique_verre_pleine,
		TypeBaie.enum.brique_verre_creuse,
	]),
	vitrage: VitrageBriqueVerre,
	menuiserie: non_applicable,
});

export const BaiePolycarbonate = BaieBase.extend({
	type: TypeBaie.extract([TypeBaie.enum.polycarbonate]),
	vitrage: VitragePolycarbonate,
	menuiserie: non_applicable,
});

export const BaieFenetreOuPorteFenetre = BaieBase.extend({
	type: TypeBaie.extract([
		TypeBaie.enum.fenetre_battante,
		TypeBaie.enum.fenetre_coulissante,
		TypeBaie.enum.porte_fenetre_coulissante,
		TypeBaie.enum.porte_fenetre_battante,
	]),
	vitrage: VitrageFenetre,
	menuiserie: Menuiserie,
});

export const Baie = z.union([
	BaieBriqueVerre,
	BaiePolycarbonate,
	BaieFenetreOuPorteFenetre,
]);

export const BaiePerformance = z.intersection(
	Baie,
	z.object({
		data: z.object({
			sdep: z.number(),
			b: z.number(),
			dp: z.number(),
			u: z.number(),
			aiu: z.number().nullable(),
			isolation_aiu: z.boolean().nullable(),
			deltar: z.number(),
			uw: z.number(),
			uw1: z.number(),
			uw2: z.number().nullable(),
			ug: z.number(),
			ug1: z.number(),
			ug2: z.number().nullable(),
			sse: z.number(),
			t: z.number(),
			sw: z.number(),
			sw1: z.number(),
			sw2: z.number().nullable(),
			fe: z.number(),
			fe1: z.number(),
			fe2: z.number(),
			omb: z.number(),
		}),
	}),
);

export type Baie = z.infer<typeof Baie>;
export type BaiePerformance = z.infer<typeof BaiePerformance>;
export type BaieBase = z.infer<typeof BaieBase>;
export type BaieBriqueVerre = z.infer<typeof BaieBriqueVerre>;
export type BaiePolycarbonate = z.infer<typeof BaiePolycarbonate>;
export type BaieFenetreOuPorteFenetre = z.infer<
	typeof BaieFenetreOuPorteFenetre
>;
export type Position = z.infer<typeof Position>;
export type PositionBase = z.infer<typeof PositionBase>;
export type PositionVerticale = z.infer<typeof PositionVerticale>;
export type PositionHorizontale = z.infer<typeof PositionHorizontale>;
export type Menuiserie = z.infer<typeof Menuiserie>;
export type Vitrage = z.infer<typeof Vitrage>;
export type VitrageBase = z.infer<typeof VitrageBase>;
export type VitrageSimple = z.infer<typeof VitrageSimple>;
export type VitrageComplexe = z.infer<typeof VitrageComplexe>;
export type VitrageBriqueVerre = z.infer<typeof VitrageBriqueVerre>;
export type VitragePolycarbonate = z.infer<typeof VitragePolycarbonate>;
export type VitrageFenetre = z.infer<typeof VitrageFenetre>;
export type VitrageInconnu = z.infer<typeof VitrageInconnu>;
export type Survitrage = z.infer<typeof Survitrage>;
