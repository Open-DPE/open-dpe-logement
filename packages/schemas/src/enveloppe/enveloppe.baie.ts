import * as z from "zod";
import { addIssue, bind, ISSUE_CODES, checkAnnee } from "../issues.js";
import type { EnumValues, Override } from "../utils.js";
import {
	reference,
	description,
	inclinaison,
	annee,
} from "../common/common.js";

import { MasqueSchema } from "./enveloppe.masque.js";

import {
	MateriauMenuiserie,
	Orientation,
	TypePose,
	TypeVitrage,
	PositionLocalNonChauffeSchema,
	PositionAutresSchema,
	type PositionLiee,
	type ParoiContext,
	parsePosition,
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

const _PositionSchema = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
	type_pose: z.enum(TypePose).meta({ title: "Type de pose" }),
	reference_baie: reference.nullable().meta({ title: "Référence de la baie" }),
	inclinaison,
	orientation: z.enum(Orientation).meta({ title: "Orientation" }),
	masques: z.array(MasqueSchema).meta({ title: "Masques" }),
});

// Deux axes indépendants : l'orientation (et son inclinaison) et la mitoyenneté.
const PositionSchema = z.intersection(
	z.discriminatedUnion("orientation", [
		_PositionSchema.extend({
			inclinaison: inclinaison.positive(),
			orientation: _PositionSchema.shape.orientation.exclude([
				Orientation.horizontale,
			]),
		}),
		_PositionSchema.extend({
			inclinaison: z.literal(0),
			orientation: _PositionSchema.shape.orientation.extract([
				Orientation.horizontale,
			]),
		}),
	]),
	z.discriminatedUnion("mitoyennete", [
		PositionLocalNonChauffeSchema,
		PositionAutresSchema,
	]),
);

export type PositionSchema = z.infer<typeof PositionSchema>;
export type Position = PositionLiee<PositionSchema>;

const MenuiserieSchema = z.object({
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

export type MenuiserieSchema = z.infer<typeof MenuiserieSchema>;
export type Menuiserie = MenuiserieSchema;

const _VitrageSchema = z.object({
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

const VitragePolycarbonateSchema = _VitrageSchema.pick({ type: true }).extend({
	type: _VitrageSchema.shape.type.extract([TypeVitrage.polycarbonate]),
});

export type VitragePolycarbonateSchema = z.infer<
	typeof VitragePolycarbonateSchema
>;
export type VitragePolycarbonate = VitragePolycarbonateSchema;

const VitrageBriqueVerreSchema = _VitrageSchema.pick({ type: true }).extend({
	type: _VitrageSchema.shape.type.extract([TypeVitrage.brique_verre]),
});

export type VitrageBriqueVerreSchema = z.infer<typeof VitrageBriqueVerreSchema>;
export type VitrageBriqueVerre = VitrageBriqueVerreSchema;

const VitrageSimpleSchema = _VitrageSchema.pick({ type: true }).extend({
	type: _VitrageSchema.shape.type.extract([TypeVitrage.simple_vitrage]),
});

export type VitrageSimpleSchema = z.infer<typeof VitrageSimpleSchema>;
export type VitrageSimple = VitrageSimpleSchema;

const VitrageComplexeSchema = _VitrageSchema.extend({
	type: _VitrageSchema.shape.type.extract([
		TypeVitrage.double_vitrage,
		TypeVitrage.double_vitrage_fe,
		TypeVitrage.triple_vitrage,
		TypeVitrage.triple_vitrage_fe,
	]),
});

export type VitrageComplexeSchema = z.infer<typeof VitrageComplexeSchema>;
export type VitrageComplexe = VitrageComplexeSchema;

const VitrageFenetreSchema = z.discriminatedUnion("type", [
	VitrageSimpleSchema,
	VitrageComplexeSchema,
]);

export type VitrageFenetreSchema = z.infer<typeof VitrageFenetreSchema>;
export type VitrageFenetre = VitrageFenetreSchema;

const VitrageSchema = z.discriminatedUnion("type", [
	VitragePolycarbonateSchema,
	VitrageBriqueVerreSchema,
	VitrageFenetreSchema,
]);

export type VitrageSchema = z.infer<typeof VitrageSchema>;
export type Vitrage = VitrageSchema;

const SurvitrageSchema = z.object({
	type: z.enum(TypeSurvitrage).meta({ title: "Type de survitrage" }),
	epaisseur_lame: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Épaisseur du survitrage", unit: "mm" }),
});

export type SurvitrageSchema = z.infer<typeof SurvitrageSchema>;
export type Survitrage = SurvitrageSchema;

const _BaieSchema = z.object({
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
	position: PositionSchema.meta({ title: "Position" }),
	vitrage: VitrageSchema.meta({ title: "Vitrage" }),
	menuiserie: MenuiserieSchema.meta({ title: "Menuiserie" }),
	survitrage: SurvitrageSchema.nullable().meta({ title: "Survitrage" }),
});

const BriqueVerreSchema = _BaieSchema.omit({ menuiserie: true }).extend({
	type: _BaieSchema.shape.type.extract([
		TypeBaie.brique_verre_pleine,
		TypeBaie.brique_verre_creuse,
	]),
	vitrage: VitrageBriqueVerreSchema,
});

export type BriqueVerreSchema = z.infer<typeof BriqueVerreSchema>;
export type BriqueVerre = Override<
	BriqueVerreSchema,
	{ position: Position }
> & {
	_kind: typeof TypeParoi.baie;
};

const PolycarbonateSchema = _BaieSchema.omit({ menuiserie: true }).extend({
	type: _BaieSchema.shape.type.extract([TypeBaie.polycarbonate]),
	vitrage: VitragePolycarbonateSchema,
});

export type PolycarbonateSchema = z.infer<typeof PolycarbonateSchema>;
export type Polycarbonate = Override<
	PolycarbonateSchema,
	{ position: Position }
> & {
	_kind: typeof TypeParoi.baie;
};

const FenetreSchema = _BaieSchema.extend({
	type: _BaieSchema.shape.type.extract([
		TypeBaie.fenetre_battante,
		TypeBaie.fenetre_coulissante,
		TypeBaie.porte_fenetre_coulissante,
		TypeBaie.porte_fenetre_battante,
	]),
	vitrage: VitrageFenetreSchema,
});

export type FenetreSchema = z.infer<typeof FenetreSchema>;
export type Fenetre = Override<FenetreSchema, { position: Position }> & {
	_kind: typeof TypeParoi.baie;
};

export const BaieSchema = z
	.discriminatedUnion("type", [
		BriqueVerreSchema,
		PolycarbonateSchema,
		FenetreSchema,
	])
	.meta({ title: "Baie" });

export type BaieSchema = z.infer<typeof BaieSchema>;
export type Baie = BriqueVerre | Polycarbonate | Fenetre;

export const isBriqueVerre = (value: Baie): value is BriqueVerre =>
	value.type === TypeBaie.brique_verre_pleine ||
	value.type === TypeBaie.brique_verre_creuse;

export const isPolycarbonate = (value: Baie): value is Polycarbonate =>
	value.type === TypeBaie.polycarbonate;

export const isFenetre = (value: Baie): value is Fenetre =>
	value.type === TypeBaie.fenetre_battante ||
	value.type === TypeBaie.fenetre_coulissante ||
	value.type === TypeBaie.porte_fenetre_coulissante ||
	value.type === TypeBaie.porte_fenetre_battante;

export const isVitrageComplexe = (value: Vitrage): value is VitrageComplexe =>
	value.type === TypeVitrage.double_vitrage ||
	value.type === TypeVitrage.double_vitrage_fe ||
	value.type === TypeVitrage.triple_vitrage ||
	value.type === TypeVitrage.triple_vitrage_fe;

/**
 * Règles :
 * - L'année d'installation doit être supérieure ou égale à l'année de construction du bâtiment
 * - L'année d'installation doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - La baie référencée (double fenêtre) doit correspondre à une autre baie déclarée
 * - La baie référencée (double fenêtre) doit référencer la baie en retour
 * - Le local non chauffé référencé doit correspondre à un local non chauffé déclaré
 *
 * @throws {ParseError}
 */
export const parseBaie = (
	val: BaieSchema,
	ctx: ParoiContext & { baies: readonly BaieSchema[] },
): Baie => {
	const { baies, issues, path } = ctx;

	checkAnnee(val.annee_installation, {
		...ctx,
		path: [...path, "annee_installation"],
	});

	// La baie liée (double fenêtre) n'est pas résolue dans le modèle, la relation
	// étant réciproque : seules l'existence et la réciprocité sont contrôlées.
	if (val.position.reference_baie !== null) {
		const reference_path = [...path, "position", "reference_baie"];

		if (val.position.reference_baie === val.reference) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: reference_path,
				message: "Une baie ne peut pas se référencer elle-même",
			});
		} else {
			const liee = bind({
				entities: baies,
				reference: val.position.reference_baie,
				issues,
				path: reference_path,
				message: "La baie référencée n'existe pas",
			});
			if (liee.position.reference_baie !== val.reference) {
				addIssue({
					issues,
					code: ISSUE_CODES.UNPROCESSABLE,
					path: reference_path,
					message: "La baie référencée doit référencer cette baie en retour",
				});
			}
		}
	}

	return {
		...val,
		_kind: TypeParoi.baie,
		position: parsePosition(val.position, {
			...ctx,
			path: [...path, "position"],
		}),
	};
};
