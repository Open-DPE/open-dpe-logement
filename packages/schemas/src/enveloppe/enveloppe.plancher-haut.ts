import * as z from "zod";
import { addIssue, ISSUE_CODES } from "../issues.js";
import type { EnumValues, Override } from "../utils.js";
import { reference, description, annee } from "../common/common.js";

import {
	Inertie,
	IsolationSchema,
	PositionLocalNonChauffeSchema,
	PositionAutresSchema,
	type PositionLiee,
	type ParoiContext,
	parsePosition,
	checkAnneesParoi,
	TypeParoi,
} from "./enveloppe.paroi.common.js";

export const Configuration = {
	plancher: "plancher",
	rampants: "rampants",
	terrasse: "terrasse",
} as const;

export const ConfigurationSchema = z
	.enum(Configuration)
	.meta({ title: "Configuration" });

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
} as const;

const TypePlancherHautPlancherSchema = z.enum(TypePlancherHautPlancher);

const TypePlancherHautRampants = {
	combles_amenages_sous_rampant: "combles_amenages_sous_rampant",
	toiture_chaume: "toiture_chaume",
	bac_acier: "bac_acier",
} as const;

const TypePlancherHautRampantsSchema = z.enum(TypePlancherHautRampants);

export const TypePlancherHaut = {
	...TypePlancherHautPlancher,
	...TypePlancherHautRampants,
} as const;

export const TypePlancherHautSchema = z
	.enum(TypePlancherHaut)
	.meta({ title: "Type" });

export type TypePlancherHaut = EnumValues<typeof TypePlancherHaut>;

const _PositionSchema = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
});

const PositionSchema = z.discriminatedUnion("mitoyennete", [
	PositionLocalNonChauffeSchema.extend(_PositionSchema.shape),
	PositionAutresSchema.extend(_PositionSchema.shape),
]);

export type PositionSchema = z.infer<typeof PositionSchema>;
export type Position = PositionLiee<PositionSchema>;

export const PlancherHautSchema = z
	.object({
		reference,
		description,
		configuration: ConfigurationSchema,
		type: TypePlancherHautSchema.nullable(),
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
		position: PositionSchema.meta({ title: "Position" }),
		isolation: IsolationSchema.meta({ title: "Isolation" }),
	})
	.meta({ title: "Plancher haut" });

export type PlancherHautSchema = z.infer<typeof PlancherHautSchema>;

export type PlancherHaut = Override<
	PlancherHautSchema,
	{ position: Position }
> & {
	_kind: typeof TypeParoi.plancher_haut;
};

/**
 * Règles :
 * - L'année de construction doit être supérieure ou égale à l'année de construction du bâtiment
 * - L'année de construction doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - L'année de rénovation doit être supérieure ou égale à l'année de construction du plancher haut
 * - L'année de rénovation doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - L'année d'installation de l'isolation doit être supérieure ou égale à l'année de construction du bâtiment et du plancher haut
 * - L'année d'installation de l'isolation doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - Le local non chauffé référencé doit correspondre à un local non chauffé déclaré
 */
export const parsePlancherHaut = (
	val: PlancherHautSchema,
	ctx: ParoiContext,
): PlancherHaut => {
	checkAnneesParoi(val, ctx);

	if (val.type) {
		const r =
			val.configuration === Configuration.plancher
				? TypePlancherHautPlancherSchema.safeParse(val.type)
				: TypePlancherHautRampantsSchema.safeParse(val.type);

		if (!r.success) {
			addIssue({
				issues: ctx.issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...ctx.path, "type"],
				message: "Type de plancher haut incompatible avec la configuration",
			});
		}
	}

	return {
		...val,
		_kind: TypeParoi.plancher_haut,
		position: parsePosition(val.position, {
			...ctx,
			path: [...ctx.path, "position"],
		}),
	};
};
