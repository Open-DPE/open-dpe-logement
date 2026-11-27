import * as z from "zod";
import { type Context, checkAnnee } from "../parser.js";
import { type EnumValues, type Override, parseSchema } from "../utils.js";
import { reference, description, annee } from "../common/common.js";
import { parsePosition } from "./enveloppe.paroi.js";

import {
	MateriauMenuiserie as _MateriauMenuiserie,
	TypeVitrage as _TypeVitrage,
	TypeParoi,
	TypePose,
	PositionLocalNonChauffeDto,
	PositionAutresDto,
	type PositionLiee,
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

const PositionBaseDto = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
	sas: z.boolean().meta({ title: "Présence d'un sas d'entrée" }),
	type_pose: z.enum(TypePose).meta({ title: "Type de pose" }),
});

const PositionDto = z.discriminatedUnion("mitoyennete", [
	PositionLocalNonChauffeDto.extend(PositionBaseDto.shape),
	PositionAutresDto.extend(PositionBaseDto.shape),
]);

export type PositionDto = z.infer<typeof PositionDto>;
export type Position = PositionLiee<PositionDto>;

const MenuiserieDto = z.object({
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

export type MenuiserieDto = z.infer<typeof MenuiserieDto>;
export type Menuiserie = MenuiserieDto;

const VitrageDto = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
	type: z.enum(TypeVitrage).nullable().meta({ title: "Type de vitrage" }),
});

export type VitrageDto = z.infer<typeof VitrageDto>;
export type Vitrage = VitrageDto;

export const PorteDto = z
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
		position: PositionDto.meta({ title: "Position" }),
		menuiserie: MenuiserieDto.meta({ title: "Menuiserie" }),
		vitrage: VitrageDto.nullable().meta({ title: "Vitrage" }),
	})
	.superRefine((val, ctx) => {
		if (val.vitrage && val.vitrage.surface > 0.6 * val.position.surface) {
			ctx.addIssue({
				code: "too_big",
				origin: "number",
				maximum: 0.6 * val.position.surface,
				path: ["vitrage", "surface"],
				message: "surface vitrée supérieure à 60 % de la surface de la porte",
			});
		}
	})
	.meta({
		title: "Porte",
		description:
			"Surface vitrée inférieure ou égale à 60 % de la surface de la porte",
	});

export type PorteDto = z.infer<typeof PorteDto>;
export type Porte = Override<PorteDto, { position: Position }> & {
	_kind: typeof TypeParoi.porte;
};

/**
 * @assert année d'installation supérieure ou égale à l'année de construction du bâtiment
 * @assert année d'installation inférieure ou égale à l'année de visite
 */
export const parsePorte = (val: PorteDto, ctx: Context): Porte => {
	checkAnnee(val.annee_installation, {
		...ctx,
		path: [...ctx.path, "annee_installation"],
	});

	return {
		...val,
		_kind: TypeParoi.porte,
		position: parsePosition(val.position, {
			...ctx,
			path: [...ctx.path, "position"],
		}),
	};
};

/**
 * Valide une porte, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parsePorteDto = (val: unknown): PorteDto =>
	parseSchema(val, PorteDto);
