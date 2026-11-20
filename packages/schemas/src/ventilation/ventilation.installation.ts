import * as z from "zod";
import type { Context } from "../context.js";
import { checkAnnee } from "../issues.js";
import type { EnumValues } from "../utils.js";

import {
	type InstallationNaturelle,
	InstallationNaturelleSchema,
	TypeVentilationNaturelle,
} from "./ventilation.installation-naturelle.js";

import {
	type InstallationMecanique,
	InstallationMecaniqueSchema,
	TypeVentilationMecanique,
} from "./ventilation.installation-mecanique.js";

export const TypeVentilation = {
	...TypeVentilationNaturelle,
	...TypeVentilationMecanique,
} as const;

export type TypeVentilation = EnumValues<typeof TypeVentilation>;

export const InstallationSchema = z
	.discriminatedUnion("type", [
		InstallationNaturelleSchema,
		InstallationMecaniqueSchema,
	])
	.meta({ title: "Installation" });

export type InstallationSchema = z.infer<typeof InstallationSchema>;
export type Installation = InstallationSchema;

export const isVentilationNaturelle = (
	value: Installation,
): value is InstallationNaturelle =>
	(Object.values(TypeVentilationNaturelle) as TypeVentilation[]).includes(
		value.type,
	);

export const isVentilationMecanique = (
	value: Installation,
): value is InstallationMecanique =>
	(Object.values(TypeVentilationMecanique) as TypeVentilation[]).includes(
		value.type,
	);

/**
 * Règles :
 * - L'année d'installation d'une ventilation doit être supérieure ou égale à l'année de construction du bâtiment.
 * - L'année d'installation d'une ventilation doit être inférieure ou égale à l'année d'établissement du diagnostic.
 */
export const checkInstallation = (
	val: InstallationSchema,
	ctx: Context,
): void => {
	isVentilationMecanique(val) &&
		checkAnnee(val.annee_installation, {
			...ctx,
			path: [...ctx.path, "annee_installation"],
		});
};

export const parseInstallation = (
	val: InstallationSchema,
	ctx: Context,
): Installation => {
	checkInstallation(val, ctx);
	return val;
};
