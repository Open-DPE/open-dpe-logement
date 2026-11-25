import * as z from "zod";
import type { EnumValues } from "../utils.js";
import { reference, description } from "../common/common.js";

export const TypeVentilationNaturelle = {
	ventilation_ouverture_fenetres: "ventilation_ouverture_fenetres",
	ventilation_entrees_air_hautes_basses:
		"ventilation_entrees_air_hautes_basses",
	ventilation_naturelle_conduit_entrees_air_hygroreglables:
		"ventilation_naturelle_conduit_entrees_air_hygroreglables",
	ventilation_naturelle_conduit: "ventilation_naturelle_conduit",
} as const;

export type TypeVentilationNaturelle = EnumValues<
	typeof TypeVentilationNaturelle
>;

export const InstallationNaturelleDto = z
	.object({
		reference,
		description,
		type: z
			.enum(TypeVentilationNaturelle)
			.meta({ title: "Type de ventilation" }),
		surface: z
			.number()
			.positive()
			.meta({ title: "Surface couverte", unit: "m²" }),
	})
	.meta({ title: "Installation naturelle" });

export type InstallationNaturelleDto = z.infer<
	typeof InstallationNaturelleDto
>;

export type InstallationNaturelle = InstallationNaturelleDto;
