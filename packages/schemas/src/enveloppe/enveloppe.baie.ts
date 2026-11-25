import * as z from "zod";
import type { EnumValues, Override } from "../utils.js";

import {
	type Context,
	checkAnnee,
	checkEntityExists,
	checkUniqueReferences,
} from "../parser.js";

import {
	reference,
	description,
	inclinaison,
	annee,
} from "../common/common.js";
import { parsePosition } from "./enveloppe.paroi.js";

import { MasqueDto } from "./enveloppe.masque.js";

import {
	MateriauMenuiserie,
	Orientation,
	TypePose,
	TypeVitrage,
	PositionLocalNonChauffeDto,
	PositionAutresDto,
	type PositionLiee,
	TypeParoi,
} from "./enveloppe.paroi.common.js";

export const TypeBaie = {
	brique_verre_pleine: "brique_verre_pleine",
	brique_verre_creuse: "brique_verre_creuse",
	polycarbonate: "polycarbonate",
	fenetre_battante: "fenetre_battante",
	fenetre_coulissante: "fenetre_coulissante",
	porte_fenetre_coulissante: "porte_fenetre_coulissante",
	porte_fenetre_battante: "porte_fenetre_battante",
} as const;

export type TypeBaie = EnumValues<typeof TypeBaie>;

export const TypeFermeture = {
	sans_fermeture: "sans_fermeture",
	jalousie_accordeon: "jalousie_accordeon",
	fermeture_lames_orientables: "fermeture_lames_orientables",
	venitiens_exterieurs_metal: "venitiens_exterieurs_metal",
	volet_battant_avec_ajours_fixes: "volet_battant_avec_ajours_fixes",
	persiennes_avec_ajours_fixes: "persiennes_avec_ajours_fixes",
	fermeture_sans_ajours: "fermeture_sans_ajours",
	volets_roulants_aluminium: "volets_roulants_aluminium",
	volets_roulants_pvc_bois_epaisseur_lte_12mm:
		"volets_roulants_pvc_bois_epaisseur_lte_12mm",
	volets_roulants_pvc_bois_epaisseur_gt_12mm:
		"volets_roulants_pvc_bois_epaisseur_gt_12mm",
	persienne_coulissante_epaisseur_lte_22mm:
		"persienne_coulissante_epaisseur_lte_22mm",
	persienne_coulissante_epaisseur_gt_22mm:
		"persienne_coulissante_epaisseur_gt_22mm",
	volet_battant_pvc_bois_epaisseur_lte_22mm:
		"volet_battant_pvc_bois_epaisseur_lte_22mm",
	volet_battant_pvc_bois_epaisseur_gt_22mm:
		"volet_battant_pvc_bois_epaisseur_gt_22mm",
	fermeture_isolee_sans_ajours: "fermeture_isolee_sans_ajours",
} as const;

export type TypeFermeture = EnumValues<typeof TypeFermeture>;

export const NatureLameAir = {
	air: "air",
	argon: "argon",
	krypton: "krypton",
} as const;

export type NatureLameAir = EnumValues<typeof NatureLameAir>;

export const TypeSurvitrage = {
	survitrage_simple: "survitrage_simple",
	survitrage_fe: "survitrage_fe",
} as const;

export type TypeSurvitrage = EnumValues<typeof TypeSurvitrage>;

const PositionBaseDto = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
	type_pose: z.enum(TypePose).meta({ title: "Type de pose" }),
	reference_baie: reference.nullable().meta({ title: "Référence de la baie" }),
	inclinaison,
	orientation: z.enum(Orientation).meta({ title: "Orientation" }),
	masques: z.array(MasqueDto).meta({ title: "Masques" }),
});

// Deux axes indépendants : l'orientation (et son inclinaison) et la mitoyenneté.
const PositionDto = z.intersection(
	z.discriminatedUnion("orientation", [
		PositionBaseDto.extend({
			inclinaison: inclinaison.positive(),
			orientation: PositionBaseDto.shape.orientation.exclude([
				Orientation.horizontale,
			]),
		}),
		PositionBaseDto.extend({
			inclinaison: z.literal(0),
			orientation: PositionBaseDto.shape.orientation.extract([
				Orientation.horizontale,
			]),
		}),
	]),
	z.discriminatedUnion("mitoyennete", [
		PositionLocalNonChauffeDto,
		PositionAutresDto,
	]),
);

export type PositionDto = z.infer<typeof PositionDto>;
export type Position = PositionLiee<PositionDto>;

const MenuiserieDto = z.object({
	materiau: z.enum(MateriauMenuiserie).nullable().meta({
		title: "Matériau de la menuiserie",
	}),
	largeur_dormant: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Largeur du dormant", unit: "cm" }),
	soubassement: z.boolean().meta({ title: "Présence d'un soubassement" }),
	joint: z.boolean().nullable().meta({ title: "Présence de joint" }),
	retour_isolation: z
		.boolean()
		.nullable()
		.meta({ title: "Présence d'un retour d'isolation" }),
	rupteur_pont_thermique: z
		.boolean()
		.nullable()
		.meta({ title: "Présence d'un rupteur de pont thermique" }),
});

export type MenuiserieDto = z.infer<typeof MenuiserieDto>;
export type Menuiserie = MenuiserieDto;

const VitrageBaseDto = z.object({
	type: z.enum(TypeVitrage).meta({ title: "Type de vitrage" }),
	nature_lame: z
		.enum(NatureLameAir)
		.nullable()
		.meta({ title: "Nature de la lame d'air" }),
	epaisseur_lame: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Épaisseur de la lame", unit: "mm" }),
});

const VitragePolycarbonateDto = VitrageBaseDto.pick({ type: true }).extend({
	type: VitrageBaseDto.shape.type.extract([TypeVitrage.polycarbonate]),
});

export type VitragePolycarbonateDto = z.infer<typeof VitragePolycarbonateDto>;
export type VitragePolycarbonate = VitragePolycarbonateDto;

const VitrageBriqueVerreDto = VitrageBaseDto.pick({ type: true }).extend({
	type: VitrageBaseDto.shape.type.extract([TypeVitrage.brique_verre]),
});

export type VitrageBriqueVerreDto = z.infer<typeof VitrageBriqueVerreDto>;
export type VitrageBriqueVerre = VitrageBriqueVerreDto;

const VitrageSimpleDto = VitrageBaseDto.pick({ type: true }).extend({
	type: VitrageBaseDto.shape.type.extract([TypeVitrage.simple_vitrage]),
});

export type VitrageSimpleDto = z.infer<typeof VitrageSimpleDto>;
export type VitrageSimple = VitrageSimpleDto;

const VitrageComplexeDto = VitrageBaseDto.extend({
	type: VitrageBaseDto.shape.type.extract([
		TypeVitrage.double_vitrage,
		TypeVitrage.double_vitrage_fe,
		TypeVitrage.triple_vitrage,
		TypeVitrage.triple_vitrage_fe,
	]),
});

export type VitrageComplexeDto = z.infer<typeof VitrageComplexeDto>;
export type VitrageComplexe = VitrageComplexeDto;

const VitrageFenetreDto = z.discriminatedUnion("type", [
	VitrageSimpleDto,
	VitrageComplexeDto,
]);

export type VitrageFenetreDto = z.infer<typeof VitrageFenetreDto>;
export type VitrageFenetre = VitrageFenetreDto;

const VitrageDto = z.discriminatedUnion("type", [
	VitragePolycarbonateDto,
	VitrageBriqueVerreDto,
	VitrageFenetreDto,
]);

export type VitrageDto = z.infer<typeof VitrageDto>;
export type Vitrage = VitrageDto;

const SurvitrageDto = z.object({
	type: z.enum(TypeSurvitrage).meta({ title: "Type de survitrage" }),
	epaisseur_lame: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Épaisseur du survitrage", unit: "mm" }),
});

export type SurvitrageDto = z.infer<typeof SurvitrageDto>;
export type Survitrage = SurvitrageDto;

const BaieBaseDto = z.object({
	reference,
	description,
	type: z.enum(TypeBaie).meta({ title: "Type de baie" }),
	type_fermeture: z.enum(TypeFermeture).meta({ title: "Type de fermeture" }),
	protection_solaire: z
		.boolean()
		.meta({ title: "Présence de protection solaire" }),
	annee_installation: annee.nullable().meta({ title: "Année d'installation" }),
	ug: z.number().positive().nullable().meta({
		title: "Coefficient de transmission thermique du vitrage connu et justifié",
		unit: "W/m²K",
	}),
	uw: z.number().positive().nullable().meta({
		title:
			"Coefficient de transmission thermique de la menuiserie connu et justifié",
		unit: "W/m²K",
	}),
	u: z.number().positive().nullable().meta({
		title: "Coefficient de transmission thermique connu et justifié",
		unit: "W/m²K",
	}),
	sw: z
		.number()
		.positive()
		.lte(1)
		.nullable()
		.meta({ title: "Facteur d'ensoleillement solaire connu et justifié" }),
	position: PositionDto.meta({ title: "Position" }),
	vitrage: VitrageDto.meta({ title: "Vitrage" }),
	menuiserie: MenuiserieDto.meta({ title: "Menuiserie" }),
	survitrage: SurvitrageDto.nullable().meta({ title: "Survitrage" }),
});

const BriqueVerreDto = BaieBaseDto.omit({ menuiserie: true }).extend({
	type: BaieBaseDto.shape.type.extract([
		TypeBaie.brique_verre_pleine,
		TypeBaie.brique_verre_creuse,
	]),
	vitrage: VitrageBriqueVerreDto,
});

export type BriqueVerreDto = z.infer<typeof BriqueVerreDto>;
export type BriqueVerre = Override<BriqueVerreDto, { position: Position }> & {
	_kind: typeof TypeParoi.baie;
};

const PolycarbonateDto = BaieBaseDto.omit({ menuiserie: true }).extend({
	type: BaieBaseDto.shape.type.extract([TypeBaie.polycarbonate]),
	vitrage: VitragePolycarbonateDto,
});

export type PolycarbonateDto = z.infer<typeof PolycarbonateDto>;
export type Polycarbonate = Override<
	PolycarbonateDto,
	{ position: Position }
> & {
	_kind: typeof TypeParoi.baie;
};

const FenetreDto = BaieBaseDto.extend({
	type: BaieBaseDto.shape.type.extract([
		TypeBaie.fenetre_battante,
		TypeBaie.fenetre_coulissante,
		TypeBaie.porte_fenetre_coulissante,
		TypeBaie.porte_fenetre_battante,
	]),
	vitrage: VitrageFenetreDto,
});

export type FenetreDto = z.infer<typeof FenetreDto>;
export type Fenetre = Override<FenetreDto, { position: Position }> & {
	_kind: typeof TypeParoi.baie;
};

export const BaieDto = z
	.discriminatedUnion("type", [BriqueVerreDto, PolycarbonateDto, FenetreDto])
	.meta({ title: "Baie" });

export type BaieDto = z.infer<typeof BaieDto>;
export type Baie = BriqueVerre | Polycarbonate | Fenetre;

export function isBriqueVerre(value: BaieDto): value is BriqueVerreDto;
export function isBriqueVerre(value: Baie): value is BriqueVerre;
export function isBriqueVerre(
	value: Baie | BaieDto,
): value is BriqueVerre | BriqueVerreDto {
	return (
		value.type === TypeBaie.brique_verre_pleine ||
		value.type === TypeBaie.brique_verre_creuse
	);
}

export function isPolycarbonate(value: BaieDto): value is PolycarbonateDto;
export function isPolycarbonate(value: Baie): value is Polycarbonate;
export function isPolycarbonate(
	value: Baie | BaieDto,
): value is Polycarbonate | PolycarbonateDto {
	return value.type === TypeBaie.polycarbonate;
}

export function isFenetre(value: BaieDto): value is FenetreDto;
export function isFenetre(value: Baie): value is Fenetre;
export function isFenetre(
	value: Baie | BaieDto,
): value is Fenetre | FenetreDto {
	return (
		value.type === TypeBaie.fenetre_battante ||
		value.type === TypeBaie.fenetre_coulissante ||
		value.type === TypeBaie.porte_fenetre_coulissante ||
		value.type === TypeBaie.porte_fenetre_battante
	);
}

export function isVitrageComplexe(
	value: VitrageDto,
): value is VitrageComplexeDto;

export function isVitrageComplexe(value: Vitrage): value is VitrageComplexe;

export function isVitrageComplexe(
	value: Vitrage | VitrageDto,
): value is VitrageComplexe | VitrageComplexeDto {
	return (
		value.type === TypeVitrage.double_vitrage ||
		value.type === TypeVitrage.double_vitrage_fe ||
		value.type === TypeVitrage.triple_vitrage ||
		value.type === TypeVitrage.triple_vitrage_fe
	);
}

/**
 * @assert références des masques uniques
 * @assert année d'installation supérieure ou égale à l'année de construction du bâtiment
 * @assert année d'installation inférieure ou égale à l'année de visite
 * @assert référence de la baie pointe vers une autre baie existante
 * @assert baie référencée avec référence en retour
 */
export const parseBaie = (val: BaieDto, ctx: Context): Baie => {
	checkUniqueReferences(val.position.masques, {
		...ctx,
		path: [...ctx.path, "position", "masques"],
	});

	checkAnnee(val.annee_installation, {
		...ctx,
		path: [...ctx.path, "annee_installation"],
	});

	if (val.position.reference_baie) {
		const path = [...ctx.path, "position", "reference_baie"];

		if (val.position.reference_baie === val.reference) {
			ctx.addIssue({
				code: "custom",
				path,
				message: "baie référencée par elle-même",
			});
		} else {
			const entity = checkEntityExists(
				val.position.reference_baie,
				ctx.payload.enveloppe.baies,
				{ ...ctx, path },
			);
			if (entity && entity.position.reference_baie !== val.reference) {
				ctx.addIssue({
					code: "custom",
					path,
					message: "baie référencée sans référence en retour",
				});
			}
		}
	}
	return {
		...val,
		_kind: TypeParoi.baie,
		position: parsePosition(val.position, {
			...ctx,
			path: [...ctx.path, "position"],
		}),
	};
};
