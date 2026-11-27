import * as z from "zod";
import { type Context, checkAnnee } from "../parser.js";
import { type EnumValues, parseSchema } from "../utils.js";
import { reference, description, annee } from "../common/common.js";

export const TypeEmetteur = {
	plancher_chauffant: "plancher_chauffant",
	plafond_chauffant: "plafond_chauffant",
	radiateur_monotube: "radiateur_monotube",
	radiateur_bitube: "radiateur_bitube",
	radiateur: "radiateur",
	autres: "autres",
} as const;

export type TypeEmetteur = EnumValues<typeof TypeEmetteur>;

export const TemperatureDistribution = {
	basse: "basse",
	moyenne: "moyenne",
	haute: "haute",
} as const;

export type TemperatureDistribution = EnumValues<
	typeof TemperatureDistribution
>;

export const EmetteurBaseDto = z
	.object({
		reference,
		description,
		type: z.enum(TypeEmetteur).meta({ title: "Type d'émetteur" }),
		temperature_distribution: z
			.enum(TemperatureDistribution)
			.nullable()
			.meta({ title: "Température de distribution" }),
		annee_installation: annee
			.nullable()
			.meta({ title: "Année d'installation" }),
		robinet_thermostatique: z
			.boolean()
			.meta({ title: "Présence de robinet thermostatique" }),
	})
	.meta({ title: "Émetteur" });

const RadiateurDto = EmetteurBaseDto.extend({
	type: EmetteurBaseDto.shape.type.extract([
		TypeEmetteur.radiateur,
		TypeEmetteur.radiateur_bitube,
		TypeEmetteur.radiateur_monotube,
	]),
});

export type RadiateurDto = z.infer<typeof RadiateurDto>;
export type Radiateur = RadiateurDto;

const PlancherChauffantDto = EmetteurBaseDto.omit({
	robinet_thermostatique: true,
}).extend({
	type: EmetteurBaseDto.shape.type.extract([TypeEmetteur.plancher_chauffant]),
});

export type PlancherChauffantDto = z.infer<typeof PlancherChauffantDto>;
export type PlancherChauffant = PlancherChauffantDto;

const PlafondChauffantDto = EmetteurBaseDto.omit({
	robinet_thermostatique: true,
}).extend({
	type: EmetteurBaseDto.shape.type.extract([TypeEmetteur.plafond_chauffant]),
});

export type PlafondChauffantDto = z.infer<typeof PlafondChauffantDto>;
export type PlafondChauffant = PlafondChauffantDto;

const AutreEmetteurDto = EmetteurBaseDto.omit({
	robinet_thermostatique: true,
}).extend({
	type: EmetteurBaseDto.shape.type.extract([TypeEmetteur.autres]),
});

export type AutreEmetteurDto = z.infer<typeof AutreEmetteurDto>;
export type AutreEmetteur = AutreEmetteurDto;

export const EmetteurDto = z.discriminatedUnion("type", [
	RadiateurDto,
	PlancherChauffantDto,
	PlafondChauffantDto,
	AutreEmetteurDto,
]);

export type EmetteurDto = z.infer<typeof EmetteurDto>;
export type Emetteur = EmetteurDto;

export function isRadiateur(value: EmetteurDto): value is RadiateurDto;
export function isRadiateur(value: Emetteur): value is Radiateur;
export function isRadiateur(
	value: Emetteur | EmetteurDto,
): value is Radiateur | RadiateurDto {
	return (
		value.type === TypeEmetteur.radiateur ||
		value.type === TypeEmetteur.radiateur_bitube ||
		value.type === TypeEmetteur.radiateur_monotube
	);
}

export function isPlancherChauffant(
	value: EmetteurDto,
): value is PlancherChauffantDto;

export function isPlancherChauffant(
	value: Emetteur,
): value is PlancherChauffant;

export function isPlancherChauffant(
	value: Emetteur | EmetteurDto,
): value is PlancherChauffant | PlancherChauffantDto {
	return value.type === TypeEmetteur.plancher_chauffant;
}

export function isPlafondChauffant(
	value: EmetteurDto,
): value is PlafondChauffantDto;

export function isPlafondChauffant(value: Emetteur): value is PlafondChauffant;

export function isPlafondChauffant(
	value: Emetteur | EmetteurDto,
): value is PlafondChauffant | PlafondChauffantDto {
	return value.type === TypeEmetteur.plafond_chauffant;
}

export function isAutreEmetteur(value: EmetteurDto): value is AutreEmetteurDto;
export function isAutreEmetteur(value: Emetteur): value is AutreEmetteur;
export function isAutreEmetteur(
	value: Emetteur | EmetteurDto,
): value is AutreEmetteur | AutreEmetteurDto {
	return value.type === TypeEmetteur.autres;
}

/**
 * @assert année d'installation supérieure ou égale à l'année de construction du bâtiment
 * @assert année d'installation inférieure ou égale à l'année de visite
 */
export const parseEmetteur = (val: EmetteurDto, ctx: Context): Emetteur => {
	checkAnnee(val.annee_installation, {
		...ctx,
		path: [...ctx.path, "annee_installation"],
	});
	return val;
};

/**
 * Valide un émetteur, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseEmetteurDto = (val: unknown): EmetteurDto =>
	parseSchema(val, EmetteurDto);
