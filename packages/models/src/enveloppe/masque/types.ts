import * as z from "zod";
import { id, non_applicable } from "../../common/types.js";
import { TypeMasque, SecteurMasque } from "./enums.js";

const hauteur = z.number().positive().lt(90);
const profondeur = z.number().positive();
const secteur = SecteurMasque;

export const MasqueBase = z.object({
	id,
	description: z.string(),
	type: TypeMasque,
	hauteur: hauteur.nullable(),
	profondeur: profondeur.nullable(),
	secteur: secteur.nullable(),
});

export const MasqueLointainHomogene = MasqueBase.extend({
	type: TypeMasque.extract([TypeMasque.enum.homogene]),
	hauteur,
	profondeur: non_applicable,
	secteur: non_applicable,
});

export const MasqueLointainNonHomogene = MasqueBase.extend({
	type: TypeMasque.extract([TypeMasque.enum.non_homogene]),
	hauteur,
	secteur,
	profondeur: non_applicable,
});

export const MasqueProcheParoiLaterale = MasqueBase.extend({
	type: TypeMasque.extract([
		TypeMasque.enum.paroi_laterale_sans_obstacle_au_sud,
		TypeMasque.enum.paroi_laterale_avec_obstacle_au_sud,
	]),
	hauteur: non_applicable,
	profondeur: non_applicable,
	secteur: non_applicable,
});

export const MasqueProcheFondBalconOuLoggias = MasqueBase.extend({
	type: TypeMasque.extract([
		TypeMasque.enum.fond_balcon,
		TypeMasque.enum.fond_et_flanc_loggias,
	]),
	hauteur: non_applicable,
	secteur: non_applicable,
	profondeur,
});

export const MasqueProcheBalconOuAuvent = MasqueBase.extend({
	type: TypeMasque.extract([TypeMasque.enum.balcon_ou_auvent]),
	hauteur: non_applicable,
	secteur: non_applicable,
	profondeur,
});

export const MasqueLointain = z.union([
	MasqueLointainHomogene,
	MasqueLointainNonHomogene,
]);

export const MasqueProche = z.union([
	MasqueProcheParoiLaterale,
	MasqueProcheFondBalconOuLoggias,
	MasqueProcheBalconOuAuvent,
]);

export const Masque = z.union([MasqueLointain, MasqueProche]);
export const MasquePerformance = z.intersection(
	Masque,
	z.object({
		data: z.object({
			fe1: z.number().nullable(),
			fe2: z.number().nullable(),
			omb: z.number().nullable(),
		}),
	}),
);

export type Masque = z.infer<typeof Masque>;
export type MasquePerformance = z.infer<typeof MasquePerformance>;
export type MasqueBase = z.infer<typeof MasqueBase>;
export type MasqueLointain = z.infer<typeof MasqueLointain>;
export type MasqueProche = z.infer<typeof MasqueProche>;
export type MasqueLointainHomogene = z.infer<typeof MasqueLointainHomogene>;
export type MasqueLointainNonHomogene = z.infer<
	typeof MasqueLointainNonHomogene
>;
export type MasqueProcheParoiLaterale = z.infer<
	typeof MasqueProcheParoiLaterale
>;
export type MasqueProcheFondBalconOuLoggias = z.infer<
	typeof MasqueProcheFondBalconOuLoggias
>;
export type MasqueProcheBalconOuAuvent = z.infer<
	typeof MasqueProcheBalconOuAuvent
>;
