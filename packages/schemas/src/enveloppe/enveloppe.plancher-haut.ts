import * as z from "zod";
import type { Context } from "../parser.js";
import { type EnumValues, type Override, parseSchema } from "../utils.js";
import { reference, description, annee } from "../common/common.js";
import {
	checkParoiOpaque,
	parseParoiOpaque,
	parsePosition,
} from "./enveloppe.paroi.js";

import {
	Inertie,
	IsolationDto,
	PositionLocalNonChauffeDto,
	PositionAutresDto,
	type PositionLiee,
	TypeParoi,
} from "./enveloppe.paroi.common.js";

export const Configuration = {
	plancher: "plancher",
	rampants: "rampants",
	terrasse: "terrasse",
} as const;

export type Configuration = EnumValues<typeof Configuration>;

const TypePlancherHautPlancher = {
	plafond_avec_ou_sans_remplissage: "plafond_avec_ou_sans_remplissage",
	plafond_entre_solives_metalliques: "plafond_entre_solives_metalliques",
	plafond_entre_solives_bois: "plafond_entre_solives_bois",
	plafond_bois_sur_solives_metalliques: "plafond_bois_sur_solives_metalliques",
	plafond_bois_sous_solives_metalliques:
		"plafond_bois_sous_solives_metalliques",
	bardeaux_et_remplissage: "bardeaux_et_remplissage",
	plafond_bois_sur_solives_bois: "plafond_bois_sur_solives_bois",
	plafond_bois_sous_solives_bois: "plafond_bois_sous_solives_bois",
	dalle_beton: "dalle_beton",
	plafond_lourd: "plafond_lourd",
	plafond_patre: "plafond_patre",
	bac_acier: "bac_acier",
} as const;

const TypePlancherHautRampants = {
	combles_amenages_sous_rampant: "combles_amenages_sous_rampant",
	toiture_chaume: "toiture_chaume",
	bac_acier: "bac_acier",
} as const;

export const TypePlancherHaut = {
	...TypePlancherHautPlancher,
	...TypePlancherHautRampants,
} as const;

export type TypePlancherHaut = EnumValues<typeof TypePlancherHaut>;

const PositionBaseDto = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
});

const PositionDto = z.discriminatedUnion("mitoyennete", [
	PositionLocalNonChauffeDto.extend(PositionBaseDto.shape),
	PositionAutresDto.extend(PositionBaseDto.shape),
]);

export type PositionDto = z.infer<typeof PositionDto>;
export type Position = PositionLiee<PositionDto>;

export const PlancherHautDto = z
	.object({
		reference,
		description,
		configuration: z.enum(Configuration).meta({ title: "Configuration" }),
		type: z.enum(TypePlancherHaut).nullable().meta({ title: "Type" }),
		inertie: z.enum(Inertie).nullable().meta({ title: "Inertie" }),
		annee_construction: annee
			.nullable()
			.meta({ title: "Année de construction" }),
		annee_renovation: annee.nullable().meta({ title: "Année de rénovation" }),
		u0: z.number().positive().nullable().meta({
			title: "Coefficient de transmission thermique nu connu et justifié",
			unit: "W/m².K",
		}),
		u: z.number().positive().nullable().meta({
			title: "Coefficient de transmission thermique connu et justifié",
			unit: "W/m².K",
		}),
		position: PositionDto.meta({ title: "Position" }),
		isolation: IsolationDto.meta({ title: "Isolation" }),
	})
	.superRefine(checkParoiOpaque)
	.meta({ title: "Plancher haut" });

export type PlancherHautDto = z.infer<typeof PlancherHautDto>;

export type PlancherHaut = Override<PlancherHautDto, { position: Position }> & {
	_kind: typeof TypeParoi.plancher_haut;
};

/**
 * @see https://github.com/Open-DPE/open-dpe-logement/issues/60
 */
export const parsePlancherHaut = (
	val: PlancherHautDto,
	ctx: Context,
): PlancherHaut => {
	parseParoiOpaque(val, ctx);
	return {
		...val,
		_kind: TypeParoi.plancher_haut,
		position: parsePosition(val.position, {
			...ctx,
			path: [...ctx.path, "position"],
		}),
	};
};

/**
 * Valide un plancher haut, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parsePlancherHautDto = (val: unknown): PlancherHautDto =>
	parseSchema(val, PlancherHautDto);
