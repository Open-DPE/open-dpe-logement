import * as schemas from "@open-dpe-logement/schemas";
import * as z from "zod";

export const REGISTRY = {
	"etiquette climat": "etiquette climat",
	"etiquette energie": "etiquette energie",
	reseau: "reseau",
	"climat . c1": "climat . c1",
	"climat . sollicitations": "climat . sollicitations",
	"climat . tbase": "climat . tbase",
	"chauffage . combustion": "chauffage . combustion",
	"chauffage . emission": "chauffage . emission",
	"chauffage . i0": "chauffage . i0",
	"chauffage . pn": "chauffage . pn",
	"chauffage . rd": "chauffage . rd",
	"chauffage . rg": "chauffage . rg",
	"chauffage . rr": "chauffage . rr",
	"chauffage . scop": "chauffage . scop",
	"chauffage . tfonc30": "chauffage . tfonc30",
	"ecs . combustion": "ecs . combustion",
	"ecs . cop": "ecs . cop",
	"ecs . cr": "ecs . cr",
	"ecs . fecs": "ecs . fecs",
	"enveloppe . baie . deltar": "enveloppe . baie . deltar",
	"enveloppe . baie . ujn": "enveloppe . baie . ujn",
	"enveloppe . baie . sw": "enveloppe . baie . sw",
	"enveloppe . baie . ug": "enveloppe . baie . ug",
	"enveloppe . baie . uw": "enveloppe . baie . uw",
	"enveloppe . bver": "enveloppe . bver",
	"enveloppe . local non chauffe . b": "enveloppe . local non chauffe . b",
	"enveloppe . local non chauffe . t": "enveloppe . local non chauffe . t",
	"enveloppe . masque . fe1": "enveloppe . masque . fe1",
	"enveloppe . masque . fe2": "enveloppe . masque . fe2",
	"enveloppe . masque . omb": "enveloppe . masque . omb",
	"enveloppe . mur . u": "enveloppe . mur . u",
	"enveloppe . mur . u0": "enveloppe . mur . u0",
	"enveloppe . plancher bas . u": "enveloppe . plancher bas . u",
	"enveloppe . plancher bas . u0": "enveloppe . plancher bas . u0",
	"enveloppe . plancher bas . ue": "enveloppe . plancher bas . ue",
	"enveloppe . plancher haut . u": "enveloppe . plancher haut . u",
	"enveloppe . plancher haut . u0": "enveloppe . plancher haut . u0",
	"enveloppe . pont thermique . kpt": "enveloppe . pont thermique . kpt",
	"enveloppe . porte . u": "enveloppe . porte . u",
	"enveloppe . q4pa conv": "enveloppe . q4pa conv",
	"production . epv": "production . epv",
	"production . kpv": "production . kpv",
	"ventilation . debits": "ventilation . debits",
	"ventilation . pvent": "ventilation . pvent",
	"ventilation . pvent moy": "ventilation . pvent moy",
} as const;

export const enums = z.union([z.string(), z.array(z.string())]);

export const range = z.object({
	lt: z.number().nullable().optional(),
	lte: z.number().nullable().optional(),
	gt: z.number().nullable().optional(),
	gte: z.number().nullable().optional(),
	eq: z.number().nullable().optional(),
});

export const SCHEMAS = {
	[REGISTRY["etiquette climat"]]: z.array(
		z.strictObject({
			zone_climatique: enums,
			altitude: range,
			eges: range,
			etiquette_climat: schemas.diagnostic.Etiquette,
		}),
	),

	[REGISTRY["etiquette energie"]]: z.array(
		z.strictObject({
			zone_climatique: enums,
			altitude: range,
			cep: range,
			eges: range,
			etiquette_energie: schemas.diagnostic.Etiquette,
		}),
	),

	[REGISTRY["reseau"]]: z.array(
		z.strictObject({
			identifiant: z.string(),
			feges: z.number(),
		}),
	),

	[REGISTRY["climat . c1"]]: z.array(
		z.strictObject({
			zone_climatique: enums,
			orientation: enums,
			inclinaison: range,
			mois: enums,
			c1: z.number(),
		}),
	),

	[REGISTRY["climat . sollicitations"]]: z.array(
		z.strictObject({
			zone_climatique: enums,
			altitude: range,
			inertie_lourde_parois_anciennes: z.boolean(),
			mois: enums,
			tefs: z.number(),
			e: z.number(),
			efr26: z.number(),
			efr28: z.number(),
			text: z.number().nullable(),
			textmoy26: z.number().nullable(),
			textmoy28: z.number().nullable(),
			nref19: z.number(),
			nref21: z.number(),
			nref26: z.number(),
			nref28: z.number(),
			dh14: z.number(),
			dh19: z.number(),
			dh21: z.number(),
			dh26: z.number(),
			dh28: z.number(),
		}),
	),

	[REGISTRY["climat . tbase"]]: z.array(
		z.strictObject({
			zone_climatique: enums,
			altitude: range,
			tbase: z.number(),
		}),
	),

	[REGISTRY["chauffage . combustion"]]: z.array(
		z.strictObject({
			type: enums,
			energie: enums.nullable(),
			mode_combustion: enums.nullable(),
			annee_installation: range,
			pn: range,
			pn_max: z.number().nullable(),
			rpn: z.string(),
			rpint: z.string(),
			qp0: z.string(),
			pveilleuse: z.number(),
		}),
	),

	[REGISTRY["chauffage . emission"]]: z.array(
		z.strictObject({
			type_generateur: enums,
			type_distribution: enums.nullable(),
			type_emetteur: enums.nullable(),
			type_emission: schemas.chauffage.TypeEmission,
		}),
	),

	[REGISTRY["chauffage . i0"]]: z.array(
		z.strictObject({
			type_batiment: enums,
			type_chauffage: enums,
			type_emission: enums,
			inertie: enums.nullable(),
			installation_collective: z.boolean().nullable(),
			comptage_individuel: z.boolean().nullable(),
			regulation_terminale: z.boolean().nullable(),
			type_programmation: enums,
			i0: z.number(),
		}),
	),

	[REGISTRY["chauffage . pn"]]: z.array(
		z.strictObject({
			chaudiere_murale: z.boolean(),
			pdim: range,
			annee_installation: range,
			pn: z.number(),
		}),
	),

	[REGISTRY["chauffage . rd"]]: z.array(
		z.strictObject({
			type_distribution: enums,
			fluide_frigorigene: z.boolean(),
			temperature_distribution: enums.nullable(),
			reseau_collectif: z.boolean().nullable(),
			isolation_reseau: z.boolean().nullable(),
			rd: z.number(),
		}),
	),

	[REGISTRY["chauffage . rg"]]: z.array(
		z.strictObject({
			type: enums,
			energie: enums.nullable(),
			label: enums.nullable(),
			annee_installation: range,
			rg: z.number(),
		}),
	),

	[REGISTRY["chauffage . rr"]]: z.array(
		z.strictObject({
			type_emission: enums,
			type_generateur: enums.nullable(),
			label: enums.nullable(),
			reseau_collectif: z.boolean().nullable(),
			robinet_thermostatique: z.boolean().nullable(),
			regulation_terminale: z.boolean().nullable(),
			rr: z.number(),
		}),
	),

	[REGISTRY["chauffage . scop"]]: z.array(
		z.strictObject({
			zone_climatique: enums,
			type_generateur: enums,
			type_emetteur: enums.nullable(),
			annee_installation: range,
			scop_cop: z.string(),
			scop: z.number(),
		}),
	),

	[REGISTRY["chauffage . tfonc30"]]: z.array(
		z.strictObject({
			mode_combustion: enums,
			temperature_distribution: enums,
			annee_installation_emetteur: range,
			annee_installation_generateur: range,
			tfonc30: z.number(),
		}),
	),

	[REGISTRY["ecs . combustion"]]: z.array(
		z.strictObject({
			type: enums,
			energie: enums.nullable(),
			mode_combustion: enums.nullable(),
			volume_stockage: range,
			annee_installation: range,
			pn: range,
			pn_max: z.number().nullable(),
			rpn: z.string(),
			qp0: z.string(),
			pveilleuse: z.number(),
		}),
	),

	[REGISTRY["ecs . cop"]]: z.array(
		z.strictObject({
			type: enums,
			zone_climatique: enums,
			annee_installation: range,
			cop: z.number(),
		}),
	),

	[REGISTRY["ecs . cr"]]: z.array(
		z.strictObject({
			type: enums,
			energie: enums.nullable(),
			ballon_vertical: z.boolean().nullable(),
			label: enums.nullable(),
			volume_stockage: range,
			cr: z.number(),
		}),
	),

	[REGISTRY["ecs . fecs"]]: z.array(
		z.strictObject({
			type_batiment: enums,
			zone_climatique: enums,
			usage_solaire: enums,
			anciennete_installation: range,
			fecs: z.number(),
		}),
	),

	[REGISTRY["enveloppe . baie . deltar"]]: z.array(
		z.strictObject({
			type_fermeture: enums,
			deltar: z.number(),
		}),
	),

	[REGISTRY["enveloppe . baie . sw"]]: z.array(
		z.strictObject({
			type_baie: enums,
			soubassement: z.boolean().nullable(),
			rupteur_pont_thermique: z.boolean().nullable(),
			materiau: enums.nullable(),
			type_vitrage: enums.nullable(),
			type_pose: enums.nullable(),
			type_survitrage: enums.nullable(),
			sw: z.number(),
		}),
	),

	[REGISTRY["enveloppe . baie . ug"]]: z.array(
		z.strictObject({
			type_vitrage: enums,
			type_survitrage: enums.nullable(),
			nature_lame_air: enums.nullable(),
			epaisseur_lame_air: range,
			inclinaison_vitrage: range,
			ug: z.number(),
		}),
	),

	[REGISTRY["enveloppe . baie . ujn"]]: z.array(
		z.strictObject({
			deltar: z.number(),
			uw: z.number(),
			ujn: z.number(),
		}),
	),

	[REGISTRY["enveloppe . baie . uw"]]: z.array(
		z.strictObject({
			type_baie: enums,
			soubassement: z.boolean().nullable(),
			materiau: enums,
			rupteur_pont_thermique: z.boolean().nullable(),
			ug: z.number(),
			uw: z.number(),
		}),
	),

	[REGISTRY["enveloppe . bver"]]: z.array(
		z.strictObject({
			zone_climatique: enums,
			orientation: enums,
			isolation_paroi: z.boolean(),
			bver: z.number(),
		}),
	),

	[REGISTRY["enveloppe . local non chauffe . b"]]: z.array(
		z.strictObject({
			uvue: z.number(),
			isolation_aiu: z.boolean().nullable(),
			isolation_aue: z.boolean().nullable(),
			aiu_aue: range,
			b: z.number(),
		}),
	),

	[REGISTRY["enveloppe . local non chauffe . t"]]: z.array(
		z.strictObject({
			type_vitrage: enums,
			materiau: enums.nullable(),
			rupteur_pont_thermique: z.boolean().nullable(),
			t: z.number(),
		}),
	),

	[REGISTRY["enveloppe . masque . fe1"]]: z.array(
		z.strictObject({
			type: enums,
			orientation: enums,
			profondeur: range,
			fe1: z.number(),
		}),
	),

	[REGISTRY["enveloppe . masque . fe2"]]: z.array(
		z.strictObject({
			orientation: enums,
			hauteur: range,
			fe2: z.number(),
		}),
	),

	[REGISTRY["enveloppe . masque . omb"]]: z.array(
		z.strictObject({
			orientation: enums,
			secteur: enums.nullable(),
			hauteur: range,
			omb: z.number(),
		}),
	),

	[REGISTRY["enveloppe . mur . u"]]: z.array(
		z.strictObject({
			zone_climatique: enums,
			annee_construction_isolation: range,
			effet_joule: z.boolean(),
			u: z.number(),
		}),
	),

	[REGISTRY["enveloppe . mur . u0"]]: z.array(
		z.strictObject({
			materiau: enums,
			epaisseur: range,
			annee_construction: range,
			u0: z.number(),
		}),
	),

	[REGISTRY["enveloppe . plancher bas . u"]]: z.array(
		z.strictObject({
			zone_climatique: enums,
			annee_construction_isolation: range,
			effet_joule: z.boolean(),
			u: z.number(),
		}),
	),

	[REGISTRY["enveloppe . plancher bas . u0"]]: z.array(
		z.strictObject({
			type: enums,
			u0: z.number(),
		}),
	),

	[REGISTRY["enveloppe . plancher bas . ue"]]: z.array(
		z.strictObject({
			mitoyennete: enums,
			annee_construction: range,
			"2s/p": z.number(),
			u: z.number(),
			ue: z.number(),
		}),
	),

	[REGISTRY["enveloppe . plancher haut . u"]]: z.array(
		z.strictObject({
			configuration: enums,
			zone_climatique: enums,
			effet_joule: z.boolean(),
			annee_construction_isolation: range,
			u: z.number(),
		}),
	),

	[REGISTRY["enveloppe . plancher haut . u0"]]: z.array(
		z.strictObject({
			type: enums,
			u0: z.number(),
		}),
	),

	[REGISTRY["enveloppe . pont thermique . kpt"]]: z.array(
		z.strictObject({
			type: enums,
			isolation_mur: z.boolean(),
			type_isolation_mur: enums.nullable(),
			isolation_plancher: z.boolean().nullable(),
			type_isolation_plancher: enums.nullable(),
			type_pose_menuiserie: enums.nullable(),
			retour_isolation: z.boolean().nullable(),
			largeur_dormant: range,
			kpt: z.number(),
		}),
	),

	[REGISTRY["enveloppe . porte . u"]]: z.array(
		z.strictObject({
			sas: z.boolean(),
			materiau: enums.nullable(),
			isolation: z.boolean().nullable(),
			type_vitrage: enums.nullable(),
			taux_vitrage: range,
			u: z.number(),
		}),
	),

	[REGISTRY["enveloppe . q4pa conv"]]: z.array(
		z.strictObject({
			type_batiment: enums,
			annee_construction: range,
			joints_menuiserie: z.boolean().nullable(),
			isolation_murs_plafonds: z.boolean().nullable(),
			q4paconv: z.number(),
		}),
	),

	[REGISTRY["production . epv"]]: z.array(
		z.strictObject({
			mois: z.string(),
			zone_climatique: z.string(),
			epv: z.number(),
		}),
	),

	[REGISTRY["production . kpv"]]: z.array(
		z.strictObject({
			orientation: enums,
			inclinaison: range,
			kpv: z.number(),
		}),
	),

	[REGISTRY["ventilation . debits"]]: z.array(
		z.strictObject({
			type: enums,
			echangeur_thermique: z.boolean().nullable(),
			installation_collective: z.boolean().nullable(),
			annee_installation: range,
			qvarep_conv: z.number(),
			qvasouf_conv: z.number(),
			smea_conv: z.number(),
		}),
	),

	[REGISTRY["ventilation . pvent"]]: z.array(
		z.strictObject({
			type: enums,
			annee_installation: range,
			pvent: z.number(),
		}),
	),

	[REGISTRY["ventilation . pvent moy"]]: z.array(
		z.strictObject({
			type: enums,
			annee_installation: range,
			pvent_moy: z.number(),
		}),
	),
} satisfies Record<string, z.ZodArray<z.ZodType>>;

export type Tables = {
	[key in keyof typeof REGISTRY]: z.infer<(typeof SCHEMAS)[key]>;
};

export type TableId = keyof typeof REGISTRY;

export type Table<T extends TableId> = Tables[T];

export type TableRow<T extends TableId> = Table<T>[number];

export type TableRowKey<T extends TableId> = keyof TableRow<T>;

export type TableRowValue<
	T extends TableId,
	K extends keyof TableRow<T>,
> = TableRow<T>[K];
