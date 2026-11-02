import * as z from "zod";
import { reference, description, annee } from "../utils.js";

export const EnergieGenerateur = z
	.enum({
		electricite: "electricite",
		gaz_naturel: "gaz_naturel",
		gpl: "gpl",
		fioul: "fioul",
		bois_buche: "bois_buche",
		bois_plaquette: "bois_plaquette",
		bois_granule: "bois_granule",
		charbon: "charbon",
		reseau_urbain: "reseau_urbain",
	})
	.meta({ title: "Énergie du générateur" });

export type EnergieGenerateur = z.infer<typeof EnergieGenerateur>;

export const BienergieGenerateur = z
	.enum({
		gaz_naturel: "gaz_naturel",
		gpl: "gpl",
		fioul: "fioul",
		bois_buche: "bois_buche",
		bois_plaquette: "bois_plaquette",
		bois_granule: "bois_granule",
	})
	.meta({ title: "Énergie secondaire du générateur" });

export type BienergieGenerateur = z.infer<typeof BienergieGenerateur>;

export const UsageGenerateur = z
	.enum({
		chauffage: "chauffage",
		ecs: "ecs",
		refroidissement: "refroidissement",
	})
	.meta({ title: "Usage du générateur" });

export type UsageGenerateur = z.infer<typeof UsageGenerateur>;

export const TypeGenerateurRefroidissement = z.enum({
	pac_air_air: "pac_air_air",
	pac_air_eau: "pac_air_eau",
	pac_eau_eau: "pac_eau_eau",
	pac_eau_glycolee_eau: "pac_eau_glycolee_eau",
	pac_geothermique: "pac_geothermique",
	climatiseur: "climatiseur",
	reseau_urbain: "reseau_urbain",
});

export type TypeGenerateurRefroidissement = z.infer<
	typeof TypeGenerateurRefroidissement
>;

export const TypeGenerateurChauffage = z.enum({
	chaudiere: "chaudiere",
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
});

export type TypeGenerateurChauffage = z.infer<typeof TypeGenerateurChauffage>;

export const TypeGenerateurEcs = z.enum({
	chauffe_eau: "chauffe_eau",
	chaudiere: "chaudiere",
	cet_air_ambiant: "cet_air_ambiant",
	cet_air_exterieur: "cet_air_exterieur",
	cet_air_extrait: "cet_air_extrait",
	pac_air_eau: "pac_air_eau",
	pac_eau_eau: "pac_eau_eau",
	pac_eau_glycolee_eau: "pac_eau_glycolee_eau",
	pac_geothermique: "pac_geothermique",
	poele_bouilleur: "poele_bouilleur",
	reseau_urbain: "reseau_urbain",
});

export type TypeGenerateurEcs = z.infer<typeof TypeGenerateurEcs>;

export const TypeGenerateur = z
	.enum({
		...TypeGenerateurRefroidissement.enum,
		...TypeGenerateurChauffage.enum,
		...TypeGenerateurEcs.enum,
	})
	.meta({ title: "Type de générateur" });

export type TypeGenerateur = z.infer<typeof TypeGenerateur>;

export const Label = z
	.enum({
		flamme_verte: "flamme_verte",
		nf_performance: "nf_performance",
		ne_performance_a: "ne_performance_a",
		ne_performance_b: "ne_performance_b",
		ne_performance_c: "ne_performance_c",
	})
	.meta({ title: "Label" });

export type Label = z.infer<typeof Label>;

export const ModeCombustion = z
	.enum({
		standard: "standard",
		basse_temperature: "basse_temperature",
		condensation: "condensation",
	})
	.meta({ title: "Mode de combustion" });

export type ModeCombustion = z.infer<typeof ModeCombustion>;

const usages = (usages: UsageGenerateur[]) =>
	z
		.array(z.enum(usages))
		.min(1)
		.meta({ title: "Usages" })
		.transform((val) => [...new Set(val)]);

const usageUnique = (usage: UsageGenerateur) =>
	z
		.array(z.enum([usage]))
		.min(1)
		.transform((val) => [...new Set(val)])
		.meta({ title: "Usages" })
		.default([usage]);

const _Generateur = z.object({
	reference,
	description,
	usages: z.array(UsageGenerateur).min(1),
	annee_installation: annee.nullable().meta({ title: "Année d'installation" }),
});

const Position = z.object({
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

const Signaletique = z.object({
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
	chaudiere_murale: z.boolean().nullable().meta({ title: "Chaudière murale" }),
	ballon_vertical: z.boolean().nullable().meta({ title: "Ballon vertical" }),
	volume_stockage: z
		.number()
		.gte(0)
		.nullable()
		.meta({ title: "Volume de stockage intégré", unit: "L" }),
	label: Label.nullable(),
	mode_combustion: ModeCombustion.nullable(),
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
		.nullable()
		.meta({ title: "Rendement à pleine charge" }),
	rpint: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Rendement à charge intermédiaire" }),
	tfonc30: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Température de fonctionnement à 30%", unit: "°C" }),
	tfonc100: z
		.number()
		.positive()
		.nullable()
		.meta({ title: "Température de fonctionnement à 100%", unit: "°C" }),
});

const _Chaudiere = _Generateur.extend({
	usages: usages([UsageGenerateur.enum.chauffage, UsageGenerateur.enum.ecs]),
	type: TypeGenerateur.extract([TypeGenerateur.enum.chaudiere]),
	position: Position.omit({ reseau_urbain_id: true }),
});

const ChaudiereGaz = _Chaudiere.extend({
	energie: EnergieGenerateur.extract([
		EnergieGenerateur.enum.gaz_naturel,
		EnergieGenerateur.enum.gpl,
	]),
	signaletique: Signaletique.pick({
		pn: true,
		chaudiere_murale: true,
		mode_combustion: true,
		ventouse: true,
		regulation: true,
		pveilleuse: true,
		qp0: true,
		rpn: true,
		rpint: true,
		tfonc30: true,
		tfonc100: true,
	}).extend({
		chaudiere_murale: z.boolean(),
	}),
});

const ChaudiereFioul = ChaudiereGaz.extend({
	energie: EnergieGenerateur.extract([EnergieGenerateur.enum.fioul]),
});

const ChaudiereBois = _Chaudiere.extend({
	energie: EnergieGenerateur.extract([
		EnergieGenerateur.enum.bois_buche,
		EnergieGenerateur.enum.bois_plaquette,
		EnergieGenerateur.enum.bois_granule,
		EnergieGenerateur.enum.charbon,
	]),
	signaletique: Signaletique.pick({
		pn: true,
		mode_combustion: true,
		ventouse: true,
		regulation: true,
		pveilleuse: true,
		qp0: true,
		rpn: true,
		rpint: true,
	}),
});

const ChaudiereElectrique = _Chaudiere.extend({
	energie: EnergieGenerateur.extract([EnergieGenerateur.enum.electricite]),
	signaletique: Signaletique.pick({ pn: true }),
});

const Chaudiere = z.discriminatedUnion("energie", [
	ChaudiereGaz,
	ChaudiereFioul,
	ChaudiereBois,
	ChaudiereElectrique,
]);

const PoeleBouilleur = _Generateur.extend({
	usages: usages([UsageGenerateur.enum.chauffage, UsageGenerateur.enum.ecs]),
	type: TypeGenerateur.extract([TypeGenerateur.enum.poele_bouilleur]),
	energie: EnergieGenerateur.extract([
		EnergieGenerateur.enum.bois_buche,
		EnergieGenerateur.enum.bois_plaquette,
		EnergieGenerateur.enum.bois_granule,
	]),
	position: Position.omit({ reseau_urbain_id: true }),
	signaletique: Signaletique.pick({
		pn: true,
		mode_combustion: true,
		pveilleuse: true,
		qp0: true,
		rpn: true,
		rpint: true,
	}),
});

const PoeleOuInsert = _Generateur.extend({
	usages: usageUnique(UsageGenerateur.enum.chauffage),
	type: TypeGenerateur.extract([
		TypeGenerateurChauffage.enum.cuisiniere,
		TypeGenerateurChauffage.enum.foyer_ferme,
		TypeGenerateurChauffage.enum.insert,
		TypeGenerateurChauffage.enum.poele,
	]),
	energie: EnergieGenerateur.exclude([
		EnergieGenerateur.enum.electricite,
		EnergieGenerateur.enum.reseau_urbain,
	]),
	position: Position.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(false).default(false),
		generateur_multi_batiment: z.literal(false).default(false),
		position_volume_chauffe: z.literal(true).default(true),
	}),
	signaletique: Signaletique.pick({ pn: true, label: true }).extend({
		label: Label.extract([Label.enum.flamme_verte]).nullable(),
	}),
});

const RadiateurGaz = _Generateur.extend({
	usages: usageUnique(UsageGenerateur.enum.chauffage),
	type: TypeGenerateur.extract([TypeGenerateurChauffage.enum.radiateur_gaz]),
	energie: EnergieGenerateur.extract([
		EnergieGenerateur.enum.gaz_naturel,
		EnergieGenerateur.enum.gpl,
	]),
	position: Position.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(false).default(false),
		generateur_multi_batiment: z.literal(false).default(false),
		position_volume_chauffe: z.literal(true).default(true),
	}),
	signaletique: Signaletique.pick({
		pn: true,
		label: true,
		qp0: true,
		rpn: true,
	}).extend({
		label: Label.extract([Label.enum.flamme_verte]).nullable(),
	}),
});

const EmetteurElectrique = _Generateur.extend({
	usages: usageUnique(UsageGenerateur.enum.chauffage),
	type: TypeGenerateur.extract([
		TypeGenerateurChauffage.enum.convecteur_bi_jonction,
		TypeGenerateurChauffage.enum.convecteur_electrique,
		TypeGenerateurChauffage.enum.panneau_rayonnant_electrique,
		TypeGenerateurChauffage.enum.plafond_rayonnant_electrique,
		TypeGenerateurChauffage.enum.plancher_rayonnant_electrique,
		TypeGenerateurChauffage.enum.radiateur_electrique,
		TypeGenerateurChauffage.enum.radiateur_electrique_accumulation,
	]),
	energie: EnergieGenerateur.extract([EnergieGenerateur.enum.electricite]),
	position: Position.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(false).default(false),
		generateur_multi_batiment: z.literal(false).default(false),
		position_volume_chauffe: z.literal(true).default(true),
	}),
	signaletique: Signaletique.pick({ pn: true, label: true }).extend({
		label: Label.extract([Label.enum.nf_performance]).nullable(),
	}),
});

const _GenerateurAirChaud = _Generateur.extend({
	usages: usageUnique(UsageGenerateur.enum.chauffage),
	type: TypeGenerateur.extract([
		TypeGenerateurChauffage.enum.generateur_air_chaud,
	]),
	position: Position.omit({ reseau_urbain_id: true }),
});

const GenerateurAirChaudCombustion = _GenerateurAirChaud.extend({
	energie: EnergieGenerateur.exclude([
		EnergieGenerateur.enum.reseau_urbain,
		EnergieGenerateur.enum.electricite,
	]),
	signaletique: Signaletique.pick({
		pn: true,
		mode_combustion: true,
		qp0: true,
		rpn: true,
		rpint: true,
	}),
});

const GenerateurAirChaudElectrique = _GenerateurAirChaud.extend({
	energie: EnergieGenerateur.extract([EnergieGenerateur.enum.electricite]),
	signaletique: Signaletique.pick({ pn: true }),
});

const GenerateurAirChaud = z.discriminatedUnion("energie", [
	GenerateurAirChaudCombustion,
	GenerateurAirChaudElectrique,
]);

const _Pac = _Generateur.extend({
	energie: EnergieGenerateur.extract([EnergieGenerateur.enum.electricite]),
	position: Position.omit({ reseau_urbain_id: true }),
});

const PacAerothermique = _Pac.extend({
	usages: usages([
		UsageGenerateur.enum.chauffage,
		UsageGenerateur.enum.refroidissement,
	]),
	type: TypeGenerateur.extract([TypeGenerateurChauffage.enum.pac_air_air]),
	signaletique: Signaletique.pick({ pn: true, seer: true, scop: true }),
});

const _PacGeothermique = _Pac.extend({
	usages: usages([
		UsageGenerateur.enum.chauffage,
		UsageGenerateur.enum.ecs,
		UsageGenerateur.enum.refroidissement,
	]),
	type: TypeGenerateur.extract([
		TypeGenerateur.enum.pac_air_eau,
		TypeGenerateur.enum.pac_eau_eau,
		TypeGenerateur.enum.pac_eau_glycolee_eau,
		TypeGenerateur.enum.pac_geothermique,
	]),
	signaletique: Signaletique.pick({
		pn: true,
		seer: true,
		scop: true,
		cop: true,
	}),
});

const PacClassique = _PacGeothermique.extend({ bienergie: z.null() });

const _PacHybride = _PacGeothermique.extend({
	signaletique: Signaletique.pick({
		pn: true,
		seer: true,
		scop: true,
		cop: true,
		mode_combustion: true,
		ventouse: true,
		regulation: true,
		pveilleuse: true,
		qp0: true,
		rpn: true,
		rpint: true,
		tfonc30: true,
		tfonc100: true,
	}),
});

const PacHybrideGaz = _PacHybride.extend({
	bienergie: BienergieGenerateur.extract([
		EnergieGenerateur.enum.gaz_naturel,
		EnergieGenerateur.enum.gpl,
	]),
});

const PacHybrideFioul = _PacHybride.extend({
	bienergie: BienergieGenerateur.extract([EnergieGenerateur.enum.fioul]),
});

const PacHybrideBois = _PacHybride.extend({
	bienergie: BienergieGenerateur.extract([
		EnergieGenerateur.enum.bois_buche,
		EnergieGenerateur.enum.bois_plaquette,
		EnergieGenerateur.enum.bois_granule,
	]),
	signaletique: _PacHybride.shape.signaletique.omit({
		tfonc30: true,
		tfonc100: true,
	}),
});

const PacGeothermique = z.discriminatedUnion("bienergie", [
	PacClassique,
	PacHybrideGaz,
	PacHybrideFioul,
	PacHybrideBois,
]);

const Pac = z.discriminatedUnion("type", [PacAerothermique, PacGeothermique]);

const _ChauffeEau = _Generateur.extend({
	usages: usageUnique(UsageGenerateur.enum.ecs),
	position: Position.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(false).default(false),
		generateur_multi_batiment: z.literal(false).default(false),
	}),
	signaletique: Signaletique.pick({
		pn: true,
		ballon_vertical: true,
		label: true,
		volume_stockage: true,
		cop: true,
		mode_combustion: true,
		ventouse: true,
		rpn: true,
		qp0: true,
		pveilleuse: true,
	}).extend({
		label: Label.extract([
			Label.enum.ne_performance_a,
			Label.enum.ne_performance_b,
			Label.enum.ne_performance_c,
		]).nullable(),
	}),
});

const ChauffeEauGaz = _ChauffeEau.extend({
	type: TypeGenerateur.extract([TypeGenerateurEcs.enum.chauffe_eau]),
	energie: EnergieGenerateur.extract([
		EnergieGenerateur.enum.gaz_naturel,
		EnergieGenerateur.enum.gpl,
	]),
	signaletique: _ChauffeEau.shape.signaletique
		.omit({ cop: true, ballon_vertical: true, label: true })
		.extend({
			mode_combustion: ModeCombustion.exclude([
				ModeCombustion.enum.basse_temperature,
			]).nullable(),
		}),
});

const ChauffeEauElectrique = _ChauffeEau.extend({
	type: TypeGenerateur.extract([TypeGenerateurEcs.enum.chauffe_eau]),
	energie: EnergieGenerateur.extract([EnergieGenerateur.enum.electricite]),
	signaletique: _ChauffeEau.shape.signaletique.pick({
		pn: true,
		volume_stockage: true,
		ballon_vertical: true,
		label: true,
	}),
});

const ChauffeEauClassique = z.discriminatedUnion("energie", [
	ChauffeEauGaz,
	ChauffeEauElectrique,
]);

const ChauffeEauThermodynamique = _ChauffeEau.extend({
	type: TypeGenerateur.extract([
		TypeGenerateurEcs.enum.cet_air_ambiant,
		TypeGenerateurEcs.enum.cet_air_exterieur,
		TypeGenerateurEcs.enum.cet_air_extrait,
	]),
	energie: EnergieGenerateur.extract([EnergieGenerateur.enum.electricite]),
	signaletique: _ChauffeEau.shape.signaletique.pick({
		pn: true,
		volume_stockage: true,
		cop: true,
	}),
});

const ChauffeEau = z.discriminatedUnion("type", [
	ChauffeEauClassique,
	ChauffeEauThermodynamique,
]);

const Climatiseur = _Generateur.extend({
	usages: usageUnique(UsageGenerateur.enum.refroidissement),
	type: TypeGenerateur.extract([TypeGenerateur.enum.climatiseur]),
	energie: EnergieGenerateur.extract([
		EnergieGenerateur.enum.electricite,
		EnergieGenerateur.enum.gaz_naturel,
		EnergieGenerateur.enum.gpl,
	]),
	position: Position.extend({
		reseau_urbain_id: z.null().default(null),
	}),
	signaletique: Signaletique.pick({
		pn: true,
		seer: true,
	}),
});

const ReseauUrbain = _Generateur.extend({
	usages: usages([
		UsageGenerateur.enum.chauffage,
		UsageGenerateur.enum.ecs,
		UsageGenerateur.enum.refroidissement,
	]),
	type: TypeGenerateur.extract([TypeGenerateur.enum.reseau_urbain]),
	energie: EnergieGenerateur.extract([EnergieGenerateur.enum.reseau_urbain]),
	position: Position.extend({
		generateur_collectif: z.literal(true).default(true),
		generateur_multi_batiment: z.literal(true).default(true),
		position_volume_chauffe: z.literal(false).default(false),
	}),
});

const GenerateurCollectifInconnu = _Generateur.extend({
	type: z.literal(null),
	usages: usages([UsageGenerateur.enum.chauffage, UsageGenerateur.enum.ecs]),
	energie: z.literal(null),
	position: Position.omit({ reseau_urbain_id: true }).extend({
		generateur_collectif: z.literal(true).default(true),
		position_volume_chauffe: z.literal(false).default(false),
	}),
});

export const Generateur = z
	.discriminatedUnion("type", [
		Chaudiere,
		PoeleBouilleur,
		PoeleOuInsert,
		RadiateurGaz,
		EmetteurElectrique,
		GenerateurAirChaud,
		Pac,
		ChauffeEau,
		Climatiseur,
		ReseauUrbain,
		GenerateurCollectifInconnu,
	])
	.meta({ title: "Générateur" });

export type Generateur = z.infer<typeof Generateur>;
export type Chaudiere = z.infer<typeof Chaudiere>;
export type ChaudiereCombustion = ChaudiereGaz | ChaudiereFioul | ChaudiereBois;
export type ChaudiereGaz = z.infer<typeof ChaudiereGaz>;
export type ChaudiereFioul = z.infer<typeof ChaudiereFioul>;
export type ChaudiereBois = z.infer<typeof ChaudiereBois>;
export type ChaudiereElectrique = z.infer<typeof ChaudiereElectrique>;
export type PoeleBouilleur = z.infer<typeof PoeleBouilleur>;
export type PoeleOuInsert = z.infer<typeof PoeleOuInsert>;
export type RadiateurGaz = z.infer<typeof RadiateurGaz>;
export type EmetteurElectrique = z.infer<typeof EmetteurElectrique>;
export type GenerateurAirChaud = z.infer<typeof GenerateurAirChaud>;
export type GenerateurAirChaudCombustion = z.infer<
	typeof GenerateurAirChaudCombustion
>;
export type GenerateurAirChaudElectrique = z.infer<
	typeof GenerateurAirChaudElectrique
>;
export type Pac = z.infer<typeof Pac>;
export type PacAerothermique = z.infer<typeof PacAerothermique>;
export type PacGeothermique = z.infer<typeof PacGeothermique>;
export type PacClassique = z.infer<typeof PacClassique>;
export type PacHybride = PacHybrideGaz | PacHybrideFioul | PacHybrideBois;
export type PacHybrideGaz = z.infer<typeof PacHybrideGaz>;
export type PacHybrideFioul = z.infer<typeof PacHybrideFioul>;
export type PacHybrideBois = z.infer<typeof PacHybrideBois>;
export type ChauffeEau = z.infer<typeof ChauffeEau>;
export type ChauffeEauGaz = z.infer<typeof ChauffeEauGaz>;
export type ChauffeEauElectrique = z.infer<typeof ChauffeEauElectrique>;
export type ChauffeEauThermodynamique = z.infer<
	typeof ChauffeEauThermodynamique
>;
export type Climatiseur = z.infer<typeof Climatiseur>;
export type ReseauUrbain = z.infer<typeof ReseauUrbain>;
export type GenerateurCollectifInconnu = z.infer<
	typeof GenerateurCollectifInconnu
>;

export type GenerateurChauffage =
	| Chaudiere
	| PoeleBouilleur
	| PoeleOuInsert
	| RadiateurGaz
	| EmetteurElectrique
	| GenerateurAirChaud
	| Pac
	| ReseauUrbain
	| GenerateurCollectifInconnu;

export type GenerateurChauffageCentral =
	| Chaudiere
	| PoeleBouilleur
	| GenerateurAirChaud
	| Pac
	| ReseauUrbain
	| GenerateurCollectifInconnu;

export type GenerateurChauffageDivise =
	| PoeleOuInsert
	| GenerateurAirChaud
	| RadiateurGaz
	| EmetteurElectrique
	| PacAerothermique;

export type GenerateurEcs =
	| Chaudiere
	| PoeleBouilleur
	| ChauffeEau
	| PacClassique
	| PacHybride
	| ReseauUrbain
	| GenerateurCollectifInconnu;

export type GenerateurRefroidissement = Climatiseur | Pac | ReseauUrbain;

export const isGenerateurChauffage = (
	value: Generateur,
): value is GenerateurChauffage => {
	return (value.usages as UsageGenerateur[]).includes(
		UsageGenerateur.enum.chauffage,
	);
};

export const isGenerateurChauffageCentral = (
	value: Generateur,
): value is GenerateurChauffageCentral => {
	return (
		isGenerateurChauffage(value) &&
		(isChaudiere(value) ||
			isPoeleBouilleur(value) ||
			isGenerateurAirChaud(value) ||
			isPac(value) ||
			isReseauUrbain(value) ||
			isGenerateurCollectifInconnu(value))
	);
};

export const isGenerateurChauffageDivise = (
	value: Generateur,
): value is GenerateurChauffageDivise => {
	return (
		isGenerateurChauffage(value) &&
		(isPoeleOuInsert(value) ||
			isGenerateurAirChaud(value) ||
			isRadiateurGaz(value) ||
			isEmetteurElectrique(value) ||
			isPacAerothermique(value))
	);
};

export const isGenerateurEcs = (value: Generateur): value is GenerateurEcs => {
	return (value.usages as UsageGenerateur[]).includes(UsageGenerateur.enum.ecs);
};

export const isGenerateurRefroidissement = (
	value: Generateur,
): value is GenerateurRefroidissement => {
	return (value.usages as UsageGenerateur[]).includes(
		UsageGenerateur.enum.refroidissement,
	);
};

export const isChaudiere = (value: Generateur): value is Chaudiere =>
	value.type === TypeGenerateur.enum.chaudiere;

export const isChaudiereCombustion = (
	value: Generateur,
): value is ChaudiereCombustion =>
	isChaudiereGaz(value) || isChaudiereFioul(value) || isChaudiereBois(value);

export const isChaudiereGaz = (value: Generateur): value is ChaudiereGaz =>
	value.type === TypeGenerateur.enum.chaudiere &&
	(value.energie === EnergieGenerateur.enum.gaz_naturel ||
		value.energie === EnergieGenerateur.enum.gpl);

export const isChaudiereFioul = (value: Generateur): value is ChaudiereFioul =>
	value.type === TypeGenerateur.enum.chaudiere &&
	value.energie === EnergieGenerateur.enum.fioul;

export const isChaudiereBois = (value: Generateur): value is ChaudiereBois =>
	value.type === TypeGenerateur.enum.chaudiere &&
	(value.energie === EnergieGenerateur.enum.bois_buche ||
		value.energie === EnergieGenerateur.enum.bois_granule ||
		value.energie === EnergieGenerateur.enum.bois_plaquette ||
		value.energie === EnergieGenerateur.enum.charbon);

export const isChaudiereElectrique = (
	value: Generateur,
): value is ChaudiereElectrique =>
	value.type === TypeGenerateur.enum.chaudiere &&
	value.energie === EnergieGenerateur.enum.electricite;

export const isPoeleBouilleur = (value: Generateur): value is PoeleBouilleur =>
	value.type === TypeGenerateur.enum.poele_bouilleur;

export const isPoeleOuInsert = (value: Generateur): value is PoeleOuInsert =>
	value.type === TypeGenerateur.enum.cuisiniere ||
	value.type === TypeGenerateur.enum.foyer_ferme ||
	value.type === TypeGenerateur.enum.insert ||
	value.type === TypeGenerateur.enum.poele;

export const isRadiateurGaz = (value: Generateur): value is RadiateurGaz =>
	value.type === TypeGenerateur.enum.radiateur_gaz;

export const isEmetteurElectrique = (
	value: Generateur,
): value is EmetteurElectrique =>
	value.type === TypeGenerateur.enum.convecteur_bi_jonction ||
	value.type === TypeGenerateur.enum.convecteur_electrique ||
	value.type === TypeGenerateur.enum.panneau_rayonnant_electrique ||
	value.type === TypeGenerateur.enum.plafond_rayonnant_electrique ||
	value.type === TypeGenerateur.enum.plancher_rayonnant_electrique ||
	value.type === TypeGenerateur.enum.radiateur_electrique ||
	value.type === TypeGenerateur.enum.radiateur_electrique_accumulation;

export const isGenerateurAirChaud = (
	value: Generateur,
): value is GenerateurAirChaud =>
	value.type === TypeGenerateur.enum.generateur_air_chaud;

export const isGenerateurAirChaudCombustion = (
	value: Generateur,
): value is GenerateurAirChaudCombustion =>
	value.type === TypeGenerateur.enum.generateur_air_chaud &&
	value.energie !== EnergieGenerateur.enum.electricite;

export const isGenerateurAirChaudElectrique = (
	value: Generateur,
): value is GenerateurAirChaudElectrique =>
	value.type === TypeGenerateur.enum.generateur_air_chaud &&
	value.energie === EnergieGenerateur.enum.electricite;

export const isPac = (value: Generateur): value is Pac =>
	value.type === TypeGenerateur.enum.pac_air_air ||
	value.type === TypeGenerateur.enum.pac_air_eau ||
	value.type === TypeGenerateur.enum.pac_eau_eau ||
	value.type === TypeGenerateur.enum.pac_eau_glycolee_eau ||
	value.type === TypeGenerateur.enum.pac_geothermique;

export const isPacAerothermique = (
	value: Generateur,
): value is PacAerothermique => value.type === TypeGenerateur.enum.pac_air_air;

export const isPacGeothermique = (
	value: Generateur,
): value is PacGeothermique =>
	value.type === TypeGenerateur.enum.pac_air_eau ||
	value.type === TypeGenerateur.enum.pac_eau_eau ||
	value.type === TypeGenerateur.enum.pac_eau_glycolee_eau ||
	value.type === TypeGenerateur.enum.pac_geothermique;

export const isPacClassique = (value: Generateur): value is PacClassique =>
	isPacGeothermique(value) && value.bienergie === null;

export const isPacHybride = (value: Generateur): value is PacHybride =>
	isPacGeothermique(value) && value.bienergie !== null;

export const isPacHybrideGaz = (value: Generateur): value is PacHybrideGaz =>
	isPacHybride(value) &&
	(value.bienergie === EnergieGenerateur.enum.gaz_naturel ||
		value.bienergie === EnergieGenerateur.enum.gpl);

export const isPacHybrideFioul = (
	value: Generateur,
): value is PacHybrideFioul =>
	isPacHybride(value) && value.bienergie === EnergieGenerateur.enum.fioul;

export const isPacHybrideBois = (value: Generateur): value is PacHybrideBois =>
	isPacHybride(value) &&
	(value.bienergie === EnergieGenerateur.enum.bois_buche ||
		value.bienergie === EnergieGenerateur.enum.bois_granule ||
		value.bienergie === EnergieGenerateur.enum.bois_plaquette);

export const isChauffeEau = (value: Generateur): value is ChauffeEau =>
	value.type === TypeGenerateur.enum.chauffe_eau ||
	value.type === TypeGenerateur.enum.cet_air_ambiant ||
	value.type === TypeGenerateur.enum.cet_air_exterieur ||
	value.type === TypeGenerateur.enum.cet_air_extrait;

export const isChauffeEauGaz = (value: Generateur): value is ChauffeEauGaz =>
	value.type === TypeGenerateur.enum.chauffe_eau &&
	value.energie !== EnergieGenerateur.enum.electricite;

export const isChauffeEauElectrique = (
	value: Generateur,
): value is ChauffeEauElectrique =>
	value.type === TypeGenerateur.enum.chauffe_eau &&
	value.energie === EnergieGenerateur.enum.electricite;

export const isChauffeEauThermodynamique = (
	value: Generateur,
): value is ChauffeEauThermodynamique =>
	value.type === TypeGenerateur.enum.cet_air_ambiant ||
	value.type === TypeGenerateur.enum.cet_air_exterieur ||
	value.type === TypeGenerateur.enum.cet_air_extrait;

export const isClimatiseur = (value: Generateur): value is Climatiseur =>
	value.type === TypeGenerateur.enum.climatiseur;

export const isReseauUrbain = (value: Generateur): value is ReseauUrbain =>
	value.type === TypeGenerateur.enum.reseau_urbain;

export const isGenerateurCollectifInconnu = (
	value: Generateur,
): value is GenerateurCollectifInconnu => value.type === null;


