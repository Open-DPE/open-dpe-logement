import * as z from "zod";
import { addIssue, checkAnnee, ISSUE_CODES } from "../issues.js";
import { type EnumValues, type Override } from "../utils.js";
import { reference, description, annee } from "../common/common.js";

import {
	MateriauMenuiserie as _MateriauMenuiserie,
	TypeVitrage as _TypeVitrage,
	TypeParoi,
	TypePose,
	PositionLocalNonChauffeSchema,
	PositionAutresSchema,
	type PositionLiee,
	type ParoiContext,
	parsePosition,
} from "./enveloppe.paroi.common.js";

export const MateriauMenuiserie = {
	pvc: _MateriauMenuiserie.pvc,
	bois: _MateriauMenuiserie.bois,
	metal: _MateriauMenuiserie.metal,
} as const;

export type MateriauMenuiserie = EnumValues<typeof MateriauMenuiserie>;

export const TypeVitrage = {
	simple_vitrage: _TypeVitrage.simple_vitrage,
	double_vitrage: _TypeVitrage.double_vitrage,
	triple_vitrage: _TypeVitrage.triple_vitrage,
} as const;

export type TypeVitrage = EnumValues<typeof TypeVitrage>;

const _PositionSchema = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
	sas: z.boolean().meta({ title: "Présence d'un sas d'entrée" }),
	type_pose: z.enum(TypePose).meta({ title: "Type de pose" }),
});

const PositionSchema = z.discriminatedUnion("mitoyennete", [
	PositionLocalNonChauffeSchema.extend(_PositionSchema.shape),
	PositionAutresSchema.extend(_PositionSchema.shape),
]);

export type PositionSchema = z.infer<typeof PositionSchema>;
export type Position = PositionLiee<PositionSchema>;

const MenuiserieSchema = z.object({
	largeur_dormant: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Largeur du dormant", unit: "cm" }),
	retour_isolation: z
		.boolean()
		.nullable()
		.meta({ title: "Présence d'un retour d'isolation" }),
	joint: z.boolean().nullable().meta({ title: "Présence de joint" }),
});

export type MenuiserieSchema = z.infer<typeof MenuiserieSchema>;
export type Menuiserie = MenuiserieSchema;

const VitrageSchema = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
	type: z.enum(TypeVitrage).nullable().meta({ title: "Type de vitrage" }),
});

export type VitrageSchema = z.infer<typeof VitrageSchema>;
export type Vitrage = VitrageSchema;

export const PorteSchema = z
	.object({
		reference,
		description,
		isolation: z.boolean().nullable().meta({ title: "Isolation" }),
		materiau: z
			.enum(MateriauMenuiserie)
			.nullable()
			.meta({ title: "Matériau de la menuiserie" }),
		annee_installation: annee
			.nullable()
			.meta({ title: "Année d'installation" }),
		u: z.number().positive().nullable().meta({
			title: "Coefficient de transmission thermique connu et justifié",
			unit: "W/m².K",
		}),
		position: PositionSchema.meta({ title: "Position" }),
		menuiserie: MenuiserieSchema.meta({ title: "Menuiserie" }),
		vitrage: VitrageSchema.nullable().meta({ title: "Vitrage" }),
	})
	.meta({ title: "Porte" });

export type PorteSchema = z.infer<typeof PorteSchema>;
export type Porte = Override<PorteSchema, { position: Position }> & {
	_kind: typeof TypeParoi.porte;
};

/**
 * Règles :
 * - L'année d'installation doit être supérieure ou égale à l'année de construction du bâtiment
 * - L'année d'installation doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - Le local non chauffé référencé doit correspondre à un local non chauffé déclaré
 * - La surface vitrée doit être inférieur ou égale à 60% de la surface totale de la porte
 *
 * @throws {ParseError}
 */
export const parsePorte = (val: PorteSchema, ctx: ParoiContext): Porte => {
	checkAnnee(val.annee_installation, {
		...ctx,
		path: [...ctx.path, "annee_installation"],
	});

	if (val.vitrage && val.vitrage.surface > 0.6 * val.position.surface) {
		addIssue({
			issues: ctx.issues,
			code: ISSUE_CODES.UNPROCESSABLE,
			path: [...ctx.path, "vitrage", "surface"],
			message:
				"La surface vitrée ne doit pas dépasser 60% de la surface totale de la porte",
		});
	}

	return {
		...val,
		_kind: TypeParoi.porte,
		position: parsePosition(val.position, {
			...ctx,
			path: [...ctx.path, "position"],
		}),
	};
};
