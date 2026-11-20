import * as z from "zod";
import type { EnumValues } from "../utils.js";
import { reference, description, annee } from "../common/common.js";

export const EnergieGenerateur = {
	electricite: "electricite",
	gaz_naturel: "gaz_naturel",
	gpl: "gpl",
	fioul: "fioul",
	bois_buche: "bois_buche",
	bois_plaquette: "bois_plaquette",
	bois_granule: "bois_granule",
	charbon: "charbon",
	reseau_urbain: "reseau_urbain",
} as const;

export const EnergieGenerateurSchema = z
	.enum(EnergieGenerateur)
	.meta({ title: "Énergie du générateur" });

export type EnergieGenerateur = EnumValues<typeof EnergieGenerateur>;

export const BienergieGenerateur = {
	gaz_naturel: "gaz_naturel",
	gpl: "gpl",
	fioul: "fioul",
	bois_buche: "bois_buche",
	bois_plaquette: "bois_plaquette",
	bois_granule: "bois_granule",
} as const;

export const BienergieGenerateurSchema = z
	.enum(BienergieGenerateur)
	.meta({ title: "Énergie secondaire du générateur" });

export type BienergieGenerateur = EnumValues<typeof BienergieGenerateur>;

export const TypeGenerateurRefroidissement = {
	pac_air_air: "pac_air_air",
	pac_air_eau: "pac_air_eau",
	pac_eau_eau: "pac_eau_eau",
	pac_eau_glycolee_eau: "pac_eau_glycolee_eau",
	pac_geothermique: "pac_geothermique",
	climatiseur: "climatiseur",
	reseau_urbain: "reseau_urbain",
} as const;

export const TypeGenerateurRefroidissementSchema = z.enum(
	TypeGenerateurRefroidissement,
);

export type TypeGenerateurRefroidissement = EnumValues<
	typeof TypeGenerateurRefroidissement
>;

export const TypeGenerateurChauffage = {
	chaudiere: "chaudiere",
	chaudiere_murale: "chaudiere_murale",
	convecteur_bi_jonction: "convecteur_bi_jonction",
	convecteur_electrique: "convecteur_electrique",
	panneau_rayonnant_electrique: "panneau_rayonnant_electrique",
	plafond_rayonnant_electrique: "plafond_rayonnant_electrique",
	plancher_rayonnant_electrique: "plancher_rayonnant_electrique",
	radiateur_electrique: "radiateur_electrique",
	radiateur_electrique_accumulation: "radiateur_electrique_accumulation",
	generateur_air_chaud: "generateur_air_chaud",
	pac_air_air: "pac_air_air",
	pac_air_eau: "pac_air_eau",
	pac_eau_eau: "pac_eau_eau",
	pac_eau_glycolee_eau: "pac_eau_glycolee_eau",
	pac_geothermique: "pac_geothermique",
	cuisiniere: "cuisiniere",
	foyer_ferme: "foyer_ferme",
	insert: "insert",
	poele: "poele",
	poele_bouilleur: "poele_bouilleur",
	radiateur_gaz: "radiateur_gaz",
	reseau_urbain: "reseau_urbain",
} as const;

export const TypeGenerateurChauffageSchema = z.enum(TypeGenerateurChauffage);

export type TypeGenerateurChauffage = EnumValues<
	typeof TypeGenerateurChauffage
>;

export const TypeGenerateurEcs = {
	chauffe_eau: "chauffe_eau",
	chaudiere: "chaudiere",
	chaudiere_murale: "chaudiere_murale",
	cet_air_ambiant: "cet_air_ambiant",
	cet_air_exterieur: "cet_air_exterieur",
	cet_air_extrait: "cet_air_extrait",
	pac_air_eau: "pac_air_eau",
	pac_eau_eau: "pac_eau_eau",
	pac_eau_glycolee_eau: "pac_eau_glycolee_eau",
	pac_geothermique: "pac_geothermique",
	poele_bouilleur: "poele_bouilleur",
	reseau_urbain: "reseau_urbain",
} as const;

export const TypeGenerateurEcsSchema = z.enum(TypeGenerateurEcs);

export type TypeGenerateurEcs = EnumValues<typeof TypeGenerateurEcs>;

export const TypeGenerateur = {
	...TypeGenerateurRefroidissement,
	...TypeGenerateurChauffage,
	...TypeGenerateurEcs,
} as const;

export const TypeGenerateurSchema = z
	.enum(TypeGenerateur)
	.meta({ title: "Type de générateur" });

export type TypeGenerateur = EnumValues<typeof TypeGenerateur>;

export const Label = {
	flamme_verte: "flamme_verte",
	nf_performance: "nf_performance",
	ne_performance_a: "ne_performance_a",
	ne_performance_b: "ne_performance_b",
	ne_performance_c: "ne_performance_c",
} as const;

export const LabelSchema = z.enum(Label).meta({ title: "Label" });

export type Label = EnumValues<typeof Label>;

export const LabelChauffage = {
	flamme_verte: Label.flamme_verte,
	nf_performance: Label.nf_performance,
} as const;

export const LabelChauffageSchema = LabelSchema.extract([
	Label.flamme_verte,
	Label.nf_performance,
]);

export type LabelChauffage = EnumValues<typeof LabelChauffage>;

export const LabelEcs = {
	ne_performance_a: Label.ne_performance_a,
	ne_performance_b: Label.ne_performance_b,
	ne_performance_c: Label.ne_performance_c,
} as const;

export const LabelEcsSchema = LabelSchema.extract([
	Label.ne_performance_a,
	Label.ne_performance_b,
	Label.ne_performance_c,
]);

export type LabelEcs = EnumValues<typeof LabelEcs>;

export const ModeCombustion = {
	standard: "standard",
	basse_temperature: "basse_temperature",
	condensation: "condensation",
} as const;

export const ModeCombustionSchema = z
	.enum(ModeCombustion)
	.meta({ title: "Mode de combustion" });

export type ModeCombustion = EnumValues<typeof ModeCombustion>;

export const PositionSchema = z.object({
	generateur_collectif: z.boolean().meta({ title: "Générateur collectif" }),
	generateur_multi_batiment: z
		.boolean()
		.meta({ title: "Générateur multi-bâtiment" }),
	position_volume_chauffe: z
		.boolean()
		.meta({ title: "Position à l'intérieur du volume chauffé" }),
	reseau_urbain_id: z
		.string()
		.nullable()
		.meta({ title: "Identifiant du réseau urbain" }),
});

export type PositionSchema = z.infer<typeof PositionSchema>;
export type Position = PositionSchema;

export const SignaletiqueSchema = z.object({
	label: LabelSchema.nullable(),
	mode_combustion: ModeCombustionSchema.nullable(),
	pn: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Puissance nominale", unit: "kW" }),
	seer: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Coefficient d'efficience énergétique saisonnier" }),
	scop: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Coefficient de performance saisonnier" }),
	cop: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Coefficient de performance" }),
	ventouse: z.boolean().nullable().meta({
		title: "Présence de ventouse",
		description:
			"Ventilateur ou autre dispositif de circulation d'air ou de produit de combustion",
	}),
	regulation: z
		.boolean()
		.nullable()
		.meta({ title: "Présence d'une régulation" }),
	pveilleuse: z
		.number()
		.nullable()
		.meta({ title: "Puissance de la veilleuse", unit: "W" }),
	qp0: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Pertes à l'arrêt", unit: "kW" }),
	rpn: z
		.number()
		.positive()
		.lte(1.5)
		.nullable()
		.meta({ title: "Rendement à pleine charge" }),
	rpint: z
		.number()
		.positive()
		.lte(1.5)
		.nullable()
		.meta({ title: "Rendement à charge intermédiaire" }),
	tfonc30: z
		.number()
		.positive()
		.lte(100)
		.nullable()
		.meta({ title: "Température de fonctionnement à 30%", unit: "°C" }),
	tfonc100: z
		.number()
		.positive()
		.lte(100)
		.nullable()
		.meta({ title: "Température de fonctionnement à 100%", unit: "°C" }),
});

export type SignaletiqueSchema = z.infer<typeof SignaletiqueSchema>;
export type Signaletique = SignaletiqueSchema;

export const StockageSchema = z
	.object({
		volume: z
			.number()
			.positive()
			.meta({ title: "Volume de stockage", unit: "L" }),
		ballon_vertical: z.boolean().meta({ title: "Ballon vertical" }),
		position_volume_chauffe: z
			.boolean()
			.meta({ title: "Position à l'intérieur du volume chauffé" }),
	})
	.meta({ title: "Stockage" });

export type StockageSchema = z.infer<typeof StockageSchema>;
export type Stockage = StockageSchema;

export const GenerateurBaseSchema = z.object({
	reference,
	description,
	annee_installation: annee.nullable().meta({ title: "Année d'installation" }),
});
