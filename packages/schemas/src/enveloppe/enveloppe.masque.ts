import * as z from "zod";
import { description } from "../utils.js";

export const TypeMasque = z
	.enum({
		homogene: "homogene",
		non_homogene: "non_homogene",
		fond_balcon: "fond_balcon",
		fond_et_flanc_loggias: "fond_et_flanc_loggias",
		balcon_ou_auvent: "balcon_ou_auvent",
		paroi_laterale_sans_obstacle_au_sud: "paroi_laterale_sans_obstacle_au_sud",
		paroi_laterale_avec_obstacle_au_sud: "paroi_laterale_avec_obstacle_au_sud",
	})
	.meta({ title: "Type de masque" });

export type TypeMasque = z.infer<typeof TypeMasque>;

export const SecteurMasque = z
	.enum({
		lateral: "lateral",
		lateral_sud: "lateral_sud",
		central: "central",
		central_sud: "central_sud",
	})
	.meta({ title: "Secteur d'orientation" });

export type SecteurMasque = z.infer<typeof SecteurMasque>;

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
	description,
	type: TypeMasque,
	hauteur,
	profondeur,
	secteur: SecteurMasque,
});

const MasqueLointainHomogeneSchema = _MasqueSchema
	.omit({ profondeur: true, secteur: true })
	.extend({ type: TypeMasque.extract([TypeMasque.enum.homogene]) });

const MasqueLointainNonHomogeneSchema = _MasqueSchema
	.omit({ profondeur: true })
	.extend({ type: TypeMasque.extract([TypeMasque.enum.non_homogene]) });

const MasqueProcheParoiLateraleSchema = _MasqueSchema
	.omit({ hauteur: true, profondeur: true, secteur: true })
	.extend({
		type: TypeMasque.extract([
			TypeMasque.enum.paroi_laterale_sans_obstacle_au_sud,
			TypeMasque.enum.paroi_laterale_avec_obstacle_au_sud,
		]),
	});

const MasqueProcheFondBalconOuLoggiasSchema = _MasqueSchema
	.omit({ hauteur: true, secteur: true })
	.extend({
		type: TypeMasque.extract([
			TypeMasque.enum.fond_balcon,
			TypeMasque.enum.fond_et_flanc_loggias,
		]),
	});

const MasqueProcheBalconOuAuventSchema = _MasqueSchema
	.omit({ hauteur: true, secteur: true })
	.extend({ type: TypeMasque.extract([TypeMasque.enum.balcon_ou_auvent]) });

const MasqueLointainSchema = z.discriminatedUnion("type", [
	MasqueLointainHomogeneSchema,
	MasqueLointainNonHomogeneSchema,
]);

const MasqueProcheSchema = z.discriminatedUnion("type", [
	MasqueProcheParoiLateraleSchema,
	MasqueProcheFondBalconOuLoggiasSchema,
	MasqueProcheBalconOuAuventSchema,
]);

export const MasqueSchema = z
	.discriminatedUnion("type", [MasqueLointainSchema, MasqueProcheSchema])
	.meta({ title: "Masque" });

export type Masque = z.infer<typeof MasqueSchema>;
export type MasqueLointain = z.infer<typeof MasqueLointainSchema>;
export type MasqueProche = z.infer<typeof MasqueProcheSchema>;

export type MasqueLointainHomogene = z.infer<
	typeof MasqueLointainHomogeneSchema
>;

export type MasqueLointainNonHomogene = z.infer<
	typeof MasqueLointainNonHomogeneSchema
>;

export type MasqueProcheParoiLaterale = z.infer<
	typeof MasqueProcheParoiLateraleSchema
>;

export type MasqueProcheFondBalconOuLoggias = z.infer<
	typeof MasqueProcheFondBalconOuLoggiasSchema
>;

export type MasqueProcheBalconOuAuvent = z.infer<
	typeof MasqueProcheBalconOuAuventSchema
>;

export function isMasqueLointain(value: Masque): value is MasqueLointain {
	return isMasqueLointainHomogene(value) || isMasqueLointainNonHomogene(value);
}

export function isMasqueProche(value: Masque): value is MasqueProche {
	return (
		isMasqueProcheParoiLaterale(value) ||
		isMasqueProcheFondBalconOuLoggias(value) ||
		isMasqueProcheBalconOuAuvent(value)
	);
}

export function isMasqueLointainHomogene(
	value: Masque,
): value is MasqueLointainHomogene {
	return value.type === TypeMasque.enum.homogene;
}

export function isMasqueLointainNonHomogene(
	value: Masque,
): value is MasqueLointainNonHomogene {
	return value.type === TypeMasque.enum.non_homogene;
}

export function isMasqueProcheParoiLaterale(
	value: Masque,
): value is MasqueProcheParoiLaterale {
	return (
		value.type === TypeMasque.enum.paroi_laterale_sans_obstacle_au_sud ||
		value.type === TypeMasque.enum.paroi_laterale_avec_obstacle_au_sud
	);
}

export function isMasqueProcheFondBalconOuLoggias(
	value: Masque,
): value is MasqueProcheFondBalconOuLoggias {
	return (
		value.type === TypeMasque.enum.fond_balcon ||
		value.type === TypeMasque.enum.fond_et_flanc_loggias
	);
}

export function isMasqueProcheBalconOuAuvent(
	value: Masque,
): value is MasqueProcheBalconOuAuvent {
	return value.type === TypeMasque.enum.balcon_ou_auvent;
}
