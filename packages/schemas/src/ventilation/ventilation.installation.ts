import * as z from "zod";
import { type Context, checkAnnee } from "../parser.js";
import { type EnumValues, parseSchema } from "../utils.js";

import {
	type InstallationNaturelle,
	InstallationNaturelleDto,
	TypeVentilationNaturelle,
} from "./ventilation.installation-naturelle.js";

import {
	type InstallationMecanique,
	InstallationMecaniqueDto,
	TypeVentilationMecanique,
} from "./ventilation.installation-mecanique.js";

export const TypeVentilation = {
	...TypeVentilationNaturelle,
	...TypeVentilationMecanique,
} as const;

export type TypeVentilation = EnumValues<typeof TypeVentilation>;

export const InstallationDto = z
	.discriminatedUnion("type", [
		InstallationNaturelleDto,
		InstallationMecaniqueDto,
	])
	.meta({ title: "Installation" });

export type InstallationDto = z.infer<typeof InstallationDto>;
export type Installation = InstallationDto;

export function isVentilationNaturelle(
	value: InstallationDto,
): value is InstallationNaturelleDto;

export function isVentilationNaturelle(
	value: Installation,
): value is InstallationNaturelle;

export function isVentilationNaturelle(
	value: Installation | InstallationDto,
): value is InstallationNaturelle | InstallationNaturelleDto {
	return (
		Object.values(TypeVentilationNaturelle) as TypeVentilation[]
	).includes(value.type);
}

export function isVentilationMecanique(
	value: InstallationDto,
): value is InstallationMecaniqueDto;

export function isVentilationMecanique(
	value: Installation,
): value is InstallationMecanique;

export function isVentilationMecanique(
	value: Installation | InstallationDto,
): value is InstallationMecanique | InstallationMecaniqueDto {
	return (
		Object.values(TypeVentilationMecanique) as TypeVentilation[]
	).includes(value.type);
}

/**
 * Valide une installation de ventilation, sans les règles qui dépendent du
 * reste du diagnostic (années).
 * @throws {ValidationError}
 */
export const parseInstallationDto = (val: unknown): InstallationDto =>
	parseSchema(val, InstallationDto);

/**
 * @assert année d'installation supérieure ou égale à l'année de construction du bâtiment
 * @assert année d'installation inférieure ou égale à l'année de visite
 */
export const parseInstallation = (
	val: InstallationDto,
	ctx: Context,
): Installation => {
	if (isVentilationMecanique(val))
		checkAnnee(val.annee_installation, {
			...ctx,
			path: [...ctx.path, "annee_installation"],
		});

	return val;
};
