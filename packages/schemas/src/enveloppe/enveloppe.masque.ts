import * as z from "zod";
import type { EnumValues } from "../utils.js";
import { reference, description } from "../common/common.js";

export const TypeMasque = {
	homogene: "homogene",
	non_homogene: "non_homogene",
	fond_balcon: "fond_balcon",
	fond_et_flanc_loggias: "fond_et_flanc_loggias",
	balcon_ou_auvent: "balcon_ou_auvent",
	paroi_laterale_sans_obstacle_au_sud: "paroi_laterale_sans_obstacle_au_sud",
	paroi_laterale_avec_obstacle_au_sud: "paroi_laterale_avec_obstacle_au_sud",
} as const;

export type TypeMasque = EnumValues<typeof TypeMasque>;

export const SecteurOrientation = {
	lateral: "lateral",
	lateral_sud: "lateral_sud",
	central: "central",
	central_sud: "central_sud",
} as const;

export type SecteurOrientation = EnumValues<typeof SecteurOrientation>;

const hauteur = z
	.number()
	.positive()
	.lt(90)
	.meta({ title: "Hauteur", unit: "°" });

const profondeur = z
	.number()
	.positive()
	.meta({ title: "Profondeur", unit: "m" });

const _MasqueSchema = z.object({
	reference,
	description,
	type: z.enum(TypeMasque).meta({ title: "Type de masque" }),
	hauteur,
	profondeur,
	secteur: z.enum(SecteurOrientation).meta({ title: "Secteur d'orientation" }),
});

const MasqueLointainHomogeneSchema = _MasqueSchema
	.omit({ profondeur: true, secteur: true })
	.extend({ type: _MasqueSchema.shape.type.extract([TypeMasque.homogene]) });

export type MasqueLointainHomogeneSchema = z.infer<
	typeof MasqueLointainHomogeneSchema
>;
export type MasqueLointainHomogene = MasqueLointainHomogeneSchema;

const MasqueLointainNonHomogeneSchema = _MasqueSchema
	.omit({ profondeur: true })
	.extend({
		type: _MasqueSchema.shape.type.extract([TypeMasque.non_homogene]),
	});

export type MasqueLointainNonHomogeneSchema = z.infer<
	typeof MasqueLointainNonHomogeneSchema
>;
export type MasqueLointainNonHomogene = MasqueLointainNonHomogeneSchema;

const MasqueProcheParoiLateraleSchema = _MasqueSchema
	.omit({ hauteur: true, profondeur: true, secteur: true })
	.extend({
		type: _MasqueSchema.shape.type.extract([
			TypeMasque.paroi_laterale_sans_obstacle_au_sud,
			TypeMasque.paroi_laterale_avec_obstacle_au_sud,
		]),
	});

export type MasqueProcheParoiLateraleSchema = z.infer<
	typeof MasqueProcheParoiLateraleSchema
>;
export type MasqueProcheParoiLaterale = MasqueProcheParoiLateraleSchema;

const MasqueProcheFondBalconOuLoggiasSchema = _MasqueSchema
	.omit({ hauteur: true, secteur: true })
	.extend({
		type: _MasqueSchema.shape.type.extract([
			TypeMasque.fond_balcon,
			TypeMasque.fond_et_flanc_loggias,
		]),
	});

export type MasqueProcheFondBalconOuLoggiasSchema = z.infer<
	typeof MasqueProcheFondBalconOuLoggiasSchema
>;
export type MasqueProcheFondBalconOuLoggias =
	MasqueProcheFondBalconOuLoggiasSchema;

const MasqueProcheBalconOuAuventSchema = _MasqueSchema
	.omit({ hauteur: true, secteur: true })
	.extend({
		type: _MasqueSchema.shape.type.extract([TypeMasque.balcon_ou_auvent]),
	});

export type MasqueProcheBalconOuAuventSchema = z.infer<
	typeof MasqueProcheBalconOuAuventSchema
>;
export type MasqueProcheBalconOuAuvent = MasqueProcheBalconOuAuventSchema;

const MasqueLointainSchema = z.discriminatedUnion("type", [
	MasqueLointainHomogeneSchema,
	MasqueLointainNonHomogeneSchema,
]);

export type MasqueLointainSchema = z.infer<typeof MasqueLointainSchema>;
export type MasqueLointain = MasqueLointainSchema;

const MasqueProcheSchema = z.discriminatedUnion("type", [
	MasqueProcheParoiLateraleSchema,
	MasqueProcheFondBalconOuLoggiasSchema,
	MasqueProcheBalconOuAuventSchema,
]);

export type MasqueProcheSchema = z.infer<typeof MasqueProcheSchema>;
export type MasqueProche = MasqueProcheSchema;

export const MasqueSchema = z
	.discriminatedUnion("type", [MasqueLointainSchema, MasqueProcheSchema])
	.meta({ title: "Masque" });

export type MasqueSchema = z.infer<typeof MasqueSchema>;
export type Masque = MasqueSchema;

export const isMasqueLointain = (value: Masque): value is MasqueLointain =>
	isMasqueLointainHomogene(value) || isMasqueLointainNonHomogene(value);

export const isMasqueProche = (value: Masque): value is MasqueProche =>
	isMasqueProcheParoiLaterale(value) ||
	isMasqueProcheFondBalconOuLoggias(value) ||
	isMasqueProcheBalconOuAuvent(value);

export const isMasqueLointainHomogene = (
	value: Masque,
): value is MasqueLointainHomogene => value.type === TypeMasque.homogene;

export const isMasqueLointainNonHomogene = (
	value: Masque,
): value is MasqueLointainNonHomogene => value.type === TypeMasque.non_homogene;

export const isMasqueProcheParoiLaterale = (
	value: Masque,
): value is MasqueProcheParoiLaterale =>
	value.type === TypeMasque.paroi_laterale_sans_obstacle_au_sud ||
	value.type === TypeMasque.paroi_laterale_avec_obstacle_au_sud;

export const isMasqueProcheFondBalconOuLoggias = (
	value: Masque,
): value is MasqueProcheFondBalconOuLoggias =>
	value.type === TypeMasque.fond_balcon ||
	value.type === TypeMasque.fond_et_flanc_loggias;

export const isMasqueProcheBalconOuAuvent = (
	value: Masque,
): value is MasqueProcheBalconOuAuvent =>
	value.type === TypeMasque.balcon_ou_auvent;
