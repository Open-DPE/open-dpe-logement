import * as z from "zod";
import { parseSchema } from "../utils.js";
import { type Context, checkAnnee } from "../parser.js";

import {
	GenerateurAirChaudDto,
	isGenerateurAirChaud,
} from "./generateur.air-chaud.js";

import { ChaudiereDto, isChaudiere } from "./generateur.chaudiere.js";
import { ChauffeEauDto, isChauffeEau } from "./generateur.chauffe-eau.js";
import { ClimatiseurDto, isClimatiseur } from "./generateur.climatiseur.js";

import {
	EmetteurElectriqueDto,
	isEmetteurElectrique,
} from "./generateur.emetteur-electrique.js";

import {
	GenerateurInconnuDto,
	isGenerateurInconnu,
} from "./generateur.inconnu.js";

import {
	PacDto,
	PacClassiqueDto,
	PacHybrideDto,
	isPac,
	isPacClassique,
	isPacHybride,
} from "./generateur.pac.js";

import {
	PoeleBouilleurDto,
	isPoeleBouilleur,
} from "./generateur.poele-bouilleur.js";

import {
	PoeleOuInsertDto,
	isPoeleOuInsert,
} from "./generateur.poele-insert.js";

import { RadiateurGazDto, isRadiateurGaz } from "./generateur.radiateur-gaz.js";

import { ReseauUrbainDto, isReseauUrbain } from "./generateur.reseau-urbain.js";

export const GenerateurChauffageDto = z
	.discriminatedUnion("type", [
		ChaudiereDto,
		PoeleBouilleurDto,
		PoeleOuInsertDto,
		RadiateurGazDto,
		EmetteurElectriqueDto,
		GenerateurAirChaudDto,
		PacDto,
		ReseauUrbainDto,
		GenerateurInconnuDto,
	])
	.meta({ title: "Générateur de chauffage" });

export type GenerateurChauffageDto = z.infer<typeof GenerateurChauffageDto>;
export type GenerateurChauffage = GenerateurChauffageDto;

export const GenerateurEcsDto = z
	.discriminatedUnion("type", [
		ChaudiereDto,
		PoeleBouilleurDto,
		ChauffeEauDto,
		PacClassiqueDto,
		PacHybrideDto,
		ReseauUrbainDto,
		GenerateurInconnuDto,
	])
	.meta({ title: "Générateur d'ECS" });

export type GenerateurEcsDto = z.infer<typeof GenerateurEcsDto>;
export type GenerateurEcs = GenerateurEcsDto;

export const GenerateurRefroidissementDto = z
	.discriminatedUnion("type", [ClimatiseurDto, PacDto, ReseauUrbainDto])
	.meta({ title: "Générateur de refroidissement" });

export type GenerateurRefroidissementDto = z.infer<
	typeof GenerateurRefroidissementDto
>;
export type GenerateurRefroidissement = GenerateurRefroidissementDto;

export const GenerateurDto = z
	.discriminatedUnion("type", [
		ChaudiereDto,
		PoeleBouilleurDto,
		PoeleOuInsertDto,
		RadiateurGazDto,
		EmetteurElectriqueDto,
		GenerateurAirChaudDto,
		PacDto,
		ChauffeEauDto,
		ClimatiseurDto,
		ReseauUrbainDto,
		GenerateurInconnuDto,
	])
	.meta({ title: "Générateur" });

export type GenerateurDto = z.infer<typeof GenerateurDto>;
export type Generateur = GenerateurDto;

export function isGenerateurChauffage(
	value: GenerateurDto,
): value is GenerateurChauffageDto;

export function isGenerateurChauffage(
	value: Generateur,
): value is GenerateurChauffage;

export function isGenerateurChauffage(
	value: GenerateurDto | Generateur,
): value is GenerateurChauffageDto | GenerateurChauffage {
	return (
		isChaudiere(value) ||
		isPoeleBouilleur(value) ||
		isPoeleOuInsert(value) ||
		isRadiateurGaz(value) ||
		isEmetteurElectrique(value) ||
		isGenerateurAirChaud(value) ||
		isPac(value) ||
		isReseauUrbain(value) ||
		isGenerateurInconnu(value)
	);
}

export function isGenerateurEcs(
	value: GenerateurDto,
): value is GenerateurEcsDto;

export function isGenerateurEcs(value: Generateur): value is GenerateurEcs;

export function isGenerateurEcs(
	value: GenerateurDto | Generateur,
): value is GenerateurEcsDto | GenerateurEcs {
	return (
		isChaudiere(value) ||
		isPoeleBouilleur(value) ||
		isChauffeEau(value) ||
		isPacClassique(value) ||
		isPacHybride(value) ||
		isReseauUrbain(value) ||
		isGenerateurInconnu(value)
	);
}

export function isGenerateurRefroidissement(
	value: GenerateurDto,
): value is GenerateurRefroidissementDto;

export function isGenerateurRefroidissement(
	value: Generateur,
): value is GenerateurRefroidissement;

export function isGenerateurRefroidissement(
	value: GenerateurDto | Generateur,
): value is GenerateurRefroidissementDto | GenerateurRefroidissement {
	return isClimatiseur(value) || isPac(value) || isReseauUrbain(value);
}

/**
 * @assert année d'installation supérieure ou égale à l'année de construction du bâtiment
 * @assert année d'installation inférieure ou égale à l'année de visite
 */
export const parseGenerateur = (
	val: GenerateurDto,
	ctx: Context,
): Generateur => {
	checkAnnee(val.annee_installation, {
		...ctx,
		path: [...ctx.path, "annee_installation"],
	});
	return val;
};

/**
 * Valide un générateur, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseGenerateurDto = (val: unknown): GenerateurDto =>
	parseSchema(val, GenerateurDto);
