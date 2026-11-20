import * as z from "zod";
import { checkAnnee } from "../issues.js";
import type { Context } from "../context.js";

import {
	GenerateurAirChaudSchema,
	isGenerateurAirChaud,
} from "./generateur.air-chaud.js";

import { ChaudiereSchema, isChaudiere } from "./generateur.chaudiere.js";

import { ChauffeEauSchema, isChauffeEau } from "./generateur.chauffe-eau.js";

import { ClimatiseurSchema, isClimatiseur } from "./generateur.climatiseur.js";

import {
	EmetteurElectriqueSchema,
	isEmetteurElectrique,
} from "./generateur.emetteur-electrique.js";

import {
	GenerateurInconnuSchema,
	isGenerateurInconnu,
} from "./generateur.inconnu.js";

import {
	PacSchema,
	PacClassiqueSchema,
	PacHybrideSchema,
	isPac,
	isPacClassique,
	isPacHybride,
} from "./generateur.pac.js";

import {
	PoeleBouilleurSchema,
	isPoeleBouilleur,
} from "./generateur.poele-bouilleur.js";

import {
	PoeleOuInsertSchema,
	isPoeleOuInsert,
} from "./generateur.poele-insert.js";

import {
	RadiateurGazSchema,
	isRadiateurGaz,
} from "./generateur.radiateur-gaz.js";

import {
	ReseauUrbainSchema,
	isReseauUrbain,
} from "./generateur.reseau-urbain.js";

export const GenerateurChauffageSchema = z
	.discriminatedUnion("type", [
		ChaudiereSchema,
		PoeleBouilleurSchema,
		PoeleOuInsertSchema,
		RadiateurGazSchema,
		EmetteurElectriqueSchema,
		GenerateurAirChaudSchema,
		PacSchema,
		ReseauUrbainSchema,
		GenerateurInconnuSchema,
	])
	.meta({ title: "Générateur de chauffage" });

export type GenerateurChauffageSchema = z.infer<
	typeof GenerateurChauffageSchema
>;
export type GenerateurChauffage = GenerateurChauffageSchema;

export const GenerateurEcsSchema = z
	.discriminatedUnion("type", [
		ChaudiereSchema,
		PoeleBouilleurSchema,
		ChauffeEauSchema,
		PacClassiqueSchema,
		PacHybrideSchema,
		ReseauUrbainSchema,
		GenerateurInconnuSchema,
	])
	.meta({ title: "Générateur d'ECS" });

export type GenerateurEcsSchema = z.infer<typeof GenerateurEcsSchema>;
export type GenerateurEcs = GenerateurEcsSchema;

export const GenerateurRefroidissementSchema = z
	.discriminatedUnion("type", [
		ClimatiseurSchema,
		PacSchema,
		ReseauUrbainSchema,
	])
	.meta({ title: "Générateur de refroidissement" });

export type GenerateurRefroidissementSchema = z.infer<
	typeof GenerateurRefroidissementSchema
>;
export type GenerateurRefroidissement = GenerateurRefroidissementSchema;

export const GenerateurSchema = z
	.discriminatedUnion("type", [
		ChaudiereSchema,
		PoeleBouilleurSchema,
		PoeleOuInsertSchema,
		RadiateurGazSchema,
		EmetteurElectriqueSchema,
		GenerateurAirChaudSchema,
		PacSchema,
		ChauffeEauSchema,
		ClimatiseurSchema,
		ReseauUrbainSchema,
		GenerateurInconnuSchema,
	])
	.meta({ title: "Générateur" });

export type GenerateurSchema = z.infer<typeof GenerateurSchema>;
export type Generateur = GenerateurSchema;

export const isGenerateurChauffage = (
	value: Generateur,
): value is GenerateurChauffage =>
	isChaudiere(value) ||
	isPoeleBouilleur(value) ||
	isPoeleOuInsert(value) ||
	isRadiateurGaz(value) ||
	isEmetteurElectrique(value) ||
	isGenerateurAirChaud(value) ||
	isPac(value) ||
	isReseauUrbain(value) ||
	isGenerateurInconnu(value);

export const isGenerateurEcs = (value: Generateur): value is GenerateurEcs =>
	isChaudiere(value) ||
	isPoeleBouilleur(value) ||
	isChauffeEau(value) ||
	isPacClassique(value) ||
	isPacHybride(value) ||
	isReseauUrbain(value) ||
	isGenerateurInconnu(value);

export const isGenerateurRefroidissement = (
	value: Generateur,
): value is GenerateurRefroidissement =>
	isClimatiseur(value) || isPac(value) || isReseauUrbain(value);

/**
 * Règles :
 * - L'année d'installation doit être supérieure ou égale à l'année de construction du bâtiment
 * - L'année d'installation doit être inférieure ou égale à l'année d'établissement du diagnostic
 */
export const parseGenerateur = (
	val: GenerateurSchema,
	ctx: Context,
): Generateur => {
	checkAnnee(val.annee_installation, {
		...ctx,
		path: [...ctx.path, "annee_installation"],
	});
	return val;
};
