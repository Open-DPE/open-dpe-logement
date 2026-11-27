import * as z from "zod";
import { type EnumValues, parseSchema } from "../utils.js";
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

const MasqueBaseDto = z.object({
	reference,
	description,
	type: z.enum(TypeMasque).meta({ title: "Type de masque" }),
	hauteur,
	profondeur,
	secteur: z.enum(SecteurOrientation).meta({ title: "Secteur d'orientation" }),
});

const MasqueLointainHomogeneDto = MasqueBaseDto.omit({
	profondeur: true,
	secteur: true,
}).extend({ type: MasqueBaseDto.shape.type.extract([TypeMasque.homogene]) });

export type MasqueLointainHomogeneDto = z.infer<
	typeof MasqueLointainHomogeneDto
>;
export type MasqueLointainHomogene = MasqueLointainHomogeneDto;

const MasqueLointainNonHomogeneDto = MasqueBaseDto.omit({
	profondeur: true,
}).extend({
	type: MasqueBaseDto.shape.type.extract([TypeMasque.non_homogene]),
});

export type MasqueLointainNonHomogeneDto = z.infer<
	typeof MasqueLointainNonHomogeneDto
>;
export type MasqueLointainNonHomogene = MasqueLointainNonHomogeneDto;

const MasqueProcheParoiLateraleDto = MasqueBaseDto.omit({
	hauteur: true,
	profondeur: true,
	secteur: true,
}).extend({
	type: MasqueBaseDto.shape.type.extract([
		TypeMasque.paroi_laterale_sans_obstacle_au_sud,
		TypeMasque.paroi_laterale_avec_obstacle_au_sud,
	]),
});

export type MasqueProcheParoiLateraleDto = z.infer<
	typeof MasqueProcheParoiLateraleDto
>;
export type MasqueProcheParoiLaterale = MasqueProcheParoiLateraleDto;

const MasqueProcheFondBalconOuLoggiasDto = MasqueBaseDto.omit({
	hauteur: true,
	secteur: true,
}).extend({
	type: MasqueBaseDto.shape.type.extract([
		TypeMasque.fond_balcon,
		TypeMasque.fond_et_flanc_loggias,
	]),
});

export type MasqueProcheFondBalconOuLoggiasDto = z.infer<
	typeof MasqueProcheFondBalconOuLoggiasDto
>;
export type MasqueProcheFondBalconOuLoggias =
	MasqueProcheFondBalconOuLoggiasDto;

const MasqueProcheBalconOuAuventDto = MasqueBaseDto.omit({
	hauteur: true,
	secteur: true,
}).extend({
	type: MasqueBaseDto.shape.type.extract([TypeMasque.balcon_ou_auvent]),
});

export type MasqueProcheBalconOuAuventDto = z.infer<
	typeof MasqueProcheBalconOuAuventDto
>;
export type MasqueProcheBalconOuAuvent = MasqueProcheBalconOuAuventDto;

const MasqueLointainDto = z.discriminatedUnion("type", [
	MasqueLointainHomogeneDto,
	MasqueLointainNonHomogeneDto,
]);

export type MasqueLointainDto = z.infer<typeof MasqueLointainDto>;
export type MasqueLointain = MasqueLointainDto;

const MasqueProcheDto = z.discriminatedUnion("type", [
	MasqueProcheParoiLateraleDto,
	MasqueProcheFondBalconOuLoggiasDto,
	MasqueProcheBalconOuAuventDto,
]);

export type MasqueProcheDto = z.infer<typeof MasqueProcheDto>;
export type MasqueProche = MasqueProcheDto;

export const MasqueDto = z
	.discriminatedUnion("type", [MasqueLointainDto, MasqueProcheDto])
	.meta({ title: "Masque" });

export type MasqueDto = z.infer<typeof MasqueDto>;
export type Masque = MasqueDto;

export function isMasqueLointain(value: MasqueDto): value is MasqueLointainDto;
export function isMasqueLointain(value: Masque): value is MasqueLointain;
export function isMasqueLointain(
	value: Masque | MasqueDto,
): value is MasqueLointain | MasqueLointainDto {
	return isMasqueLointainHomogene(value) || isMasqueLointainNonHomogene(value);
}

export function isMasqueProche(value: MasqueDto): value is MasqueProcheDto;
export function isMasqueProche(value: Masque): value is MasqueProche;
export function isMasqueProche(
	value: Masque | MasqueDto,
): value is MasqueProche | MasqueProcheDto {
	return (
		isMasqueProcheParoiLaterale(value) ||
		isMasqueProcheFondBalconOuLoggias(value) ||
		isMasqueProcheBalconOuAuvent(value)
	);
}

export function isMasqueLointainHomogene(
	value: MasqueDto,
): value is MasqueLointainHomogeneDto;

export function isMasqueLointainHomogene(
	value: Masque,
): value is MasqueLointainHomogene;

export function isMasqueLointainHomogene(
	value: Masque | MasqueDto,
): value is MasqueLointainHomogene | MasqueLointainHomogeneDto {
	return value.type === TypeMasque.homogene;
}

export function isMasqueLointainNonHomogene(
	value: MasqueDto,
): value is MasqueLointainNonHomogeneDto;

export function isMasqueLointainNonHomogene(
	value: Masque,
): value is MasqueLointainNonHomogene;

export function isMasqueLointainNonHomogene(
	value: Masque | MasqueDto,
): value is MasqueLointainNonHomogene | MasqueLointainNonHomogeneDto {
	return value.type === TypeMasque.non_homogene;
}

export function isMasqueProcheParoiLaterale(
	value: MasqueDto,
): value is MasqueProcheParoiLateraleDto;

export function isMasqueProcheParoiLaterale(
	value: Masque,
): value is MasqueProcheParoiLaterale;

export function isMasqueProcheParoiLaterale(
	value: Masque | MasqueDto,
): value is MasqueProcheParoiLaterale | MasqueProcheParoiLateraleDto {
	return (
		value.type === TypeMasque.paroi_laterale_sans_obstacle_au_sud ||
		value.type === TypeMasque.paroi_laterale_avec_obstacle_au_sud
	);
}

export function isMasqueProcheFondBalconOuLoggias(
	value: MasqueDto,
): value is MasqueProcheFondBalconOuLoggiasDto;

export function isMasqueProcheFondBalconOuLoggias(
	value: Masque,
): value is MasqueProcheFondBalconOuLoggias;

export function isMasqueProcheFondBalconOuLoggias(
	value: Masque | MasqueDto,
): value is
	MasqueProcheFondBalconOuLoggias | MasqueProcheFondBalconOuLoggiasDto {
	return (
		value.type === TypeMasque.fond_balcon ||
		value.type === TypeMasque.fond_et_flanc_loggias
	);
}

export function isMasqueProcheBalconOuAuvent(
	value: MasqueDto,
): value is MasqueProcheBalconOuAuventDto;

export function isMasqueProcheBalconOuAuvent(
	value: Masque,
): value is MasqueProcheBalconOuAuvent;

export function isMasqueProcheBalconOuAuvent(
	value: Masque | MasqueDto,
): value is MasqueProcheBalconOuAuvent | MasqueProcheBalconOuAuventDto {
	return value.type === TypeMasque.balcon_ou_auvent;
}

/**
 * Valide un masque.
 * @throws {ValidationError}
 */
export const parseMasqueDto = (val: unknown): MasqueDto =>
	parseSchema(val, MasqueDto);
