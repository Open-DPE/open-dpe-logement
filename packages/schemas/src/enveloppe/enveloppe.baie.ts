import * as z from "zod";
import { addIssue, bind, ISSUE_CODES } from "../issues.js";
import { MasqueSchema } from "./enveloppe.masque.js";

import {
	type Override,
	reference,
	description,
	annee,
	inclinaison,
} from "../utils.js";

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
} from "./enveloppe.paroi.js";

export const TypeBaie = z
	.enum({
		brique_verre_pleine: "brique_verre_pleine",
		brique_verre_creuse: "brique_verre_creuse",
		polycarbonate: "polycarbonate",
		fenetre_battante: "fenetre_battante",
		fenetre_coulissante: "fenetre_coulissante",
		porte_fenetre_coulissante: "porte_fenetre_coulissante",
		porte_fenetre_battante: "porte_fenetre_battante",
	})
	.meta({ title: "Type de baie" });

export type TypeBaie = z.infer<typeof TypeBaie>;

export const TypeFermeture = z
	.enum({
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
	})
	.meta({ title: "Type de fermeture" });

export type TypeFermeture = z.infer<typeof TypeFermeture>;

export const NatureLameAir = z
	.enum({
		air: "air",
		argon: "argon",
		krypton: "krypton",
	})
	.meta({ title: "Nature de la lame d'air" });

export type NatureLameAir = z.infer<typeof NatureLameAir>;

export const TypeSurvitrage = z
	.enum({
		survitrage_simple: "survitrage_simple",
		survitrage_fe: "survitrage_fe",
	})
	.meta({ title: "Type de survitrage" });

export type TypeSurvitrage = z.infer<typeof TypeSurvitrage>;

const _PositionSchema = z.object({
	surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
	type_pose: TypePose,
	reference_baie: reference.nullable().meta({ title: "Référence de la baie" }),
	inclinaison,
	orientation: Orientation,
	masques: z.array(MasqueSchema).meta({ title: "Masques" }),
});

// Deux axes indépendants : l'orientation (et son inclinaison) et la mitoyenneté.
const PositionSchema = z.intersection(
	z.discriminatedUnion("orientation", [
		_PositionSchema.extend({
			inclinaison: inclinaison.positive(),
			orientation: Orientation.exclude([Orientation.enum.horizontale]),
		}),
		_PositionSchema.extend({
			inclinaison: z.literal(0),
			orientation: Orientation.extract([Orientation.enum.horizontale]),
		}),
	]),
	z.discriminatedUnion("mitoyennete", [
		PositionLocalNonChauffeSchema,
		PositionAutresSchema,
	]),
);

type PositionSchema = z.infer<typeof PositionSchema>;
type Position = PositionLiee<PositionSchema>;

const MenuiserieSchema = z.object({
	materiau: MateriauMenuiserie.nullable(),
	largeur_dormant: z.number().positive().nullable(),
	soubassement: z.boolean(),
	joint: z.boolean().nullable(),
	retour_isolation: z.boolean().nullable(),
	rupteur_pont_thermique: z.boolean().nullable(),
});

const _VitrageSchema = z.object({
	type: TypeVitrage.nullable(),
	nature_lame: NatureLameAir.nullable(),
	epaisseur_lame: z.number().positive().nullable(),
});

const VitrageSimpleSchema = _VitrageSchema.pick({ type: true }).extend({
	type: TypeVitrage.extract([TypeVitrage.enum.simple_vitrage]),
});

const VitrageComplexeSchema = _VitrageSchema.extend({
	type: TypeVitrage.extract([
		TypeVitrage.enum.double_vitrage,
		TypeVitrage.enum.double_vitrage_fe,
		TypeVitrage.enum.triple_vitrage,
		TypeVitrage.enum.triple_vitrage_fe,
	]),
});

const VitrageInconnuSchema = _VitrageSchema.pick({ type: true }).extend({
	type: z.null(),
});

const VitrageSchema = z.discriminatedUnion("type", [
	VitrageSimpleSchema,
	VitrageComplexeSchema,
	VitrageInconnuSchema,
]);

const SurvitrageSchema = z.object({
	type: TypeSurvitrage.nullable(),
	epaisseur_lame: z.number().positive().nullable(),
});

const _BaieSchema = z.object({
	reference,
	description,
	type: TypeBaie,
	type_fermeture: TypeFermeture,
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
	type: TypeBaie.extract([
		TypeBaie.enum.brique_verre_pleine,
		TypeBaie.enum.brique_verre_creuse,
	]),
	vitrage: _VitrageSchema.pick({ type: true }).extend({
		type: TypeVitrage.extract([TypeVitrage.enum.brique_verre]),
	}),
});

const PolycarbonateSchema = _BaieSchema.omit({ menuiserie: true }).extend({
	type: TypeBaie.extract([TypeBaie.enum.polycarbonate]),
	vitrage: _VitrageSchema.pick({ type: true }).extend({
		type: TypeVitrage.extract([TypeVitrage.enum.polycarbonate]),
	}),
});

const FenetreSchema = _BaieSchema.extend({
	type: TypeBaie.extract([
		TypeBaie.enum.fenetre_battante,
		TypeBaie.enum.fenetre_coulissante,
		TypeBaie.enum.porte_fenetre_coulissante,
		TypeBaie.enum.porte_fenetre_battante,
	]),
});

export const BaieSchema = z
	.discriminatedUnion("type", [
		BriqueVerreSchema,
		PolycarbonateSchema,
		FenetreSchema,
	])
	.meta({ title: "Baie" });

type BaieSchema = z.infer<typeof BaieSchema>;
type FenetreSchema = z.infer<typeof FenetreSchema>;
type BriqueVerreSchema = z.infer<typeof BriqueVerreSchema>;
type PolycarbonateSchema = z.infer<typeof PolycarbonateSchema>;

export type Baie = BaieBriqueVerre | BaiePolycarbonate | BaieFenetre;
export type BaieFenetre = Override<FenetreSchema, { position: Position }>;
export type BaieBriqueVerre = Override<
	BriqueVerreSchema,
	{ position: Position }
>;
export type BaiePolycarbonate = Override<
	PolycarbonateSchema,
	{ position: Position }
>;

export const isBaieBriqueVerre = (value: Baie): value is BaieBriqueVerre =>
	value.type === TypeBaie.enum.brique_verre_pleine ||
	value.type === TypeBaie.enum.brique_verre_creuse;

export const isBaiePolycarbonate = (value: Baie): value is BaiePolycarbonate =>
	value.type === TypeBaie.enum.polycarbonate;

export const isBaieFenetre = (value: Baie): value is BaieFenetre =>
	value.type === TypeBaie.enum.fenetre_battante ||
	value.type === TypeBaie.enum.fenetre_coulissante ||
	value.type === TypeBaie.enum.porte_fenetre_coulissante ||
	value.type === TypeBaie.enum.porte_fenetre_battante;

/**
 * Règles :
 * - L'année d'installation doit être supérieure ou égale à l'année de construction du bâtiment
 * - L'année d'installation doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - La baie référencée (double fenêtre) doit correspondre à une baie déclarée
 * - Le local non chauffé référencé doit correspondre à un local non chauffé déclaré
 *
 * @throws {ParseError}
 */
export const parseBaie = (
	val: BaieSchema,
	ctx: ParoiContext & { baies: readonly BaieSchema[] },
): Baie => {
	const { annee_construction, annee_etablissement, baies, issues, path } = ctx;

	if (val.annee_installation !== null) {
		if (val.annee_installation < annee_construction) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "annee_installation"],
				message:
					"L'année d'installation doit être supérieure ou égale à l'année de construction du bâtiment",
			});
		}
		if (val.annee_installation > annee_etablissement) {
			addIssue({
				issues,
				code: ISSUE_CODES.UNPROCESSABLE,
				path: [...path, "annee_installation"],
				message:
					"L'année d'installation doit être inférieure ou égale à l'année d'établissement du diagnostic",
			});
		}
	}

	// La baie liée (double fenêtre) n'est pas résolue dans le modèle, la relation
	// étant réciproque : seule l'existence de la référence est contrôlée.
	if (val.position.reference_baie !== null) {
		bind({
			entities: baies,
			reference: val.position.reference_baie,
			issues,
			path: [...path, "position", "reference_baie"],
			message: "La baie référencée n'existe pas",
		});
	}

	return {
		...val,
		position: parsePosition(val.position, {
			...ctx,
			path: [...path, "position"],
		}),
	};
};
