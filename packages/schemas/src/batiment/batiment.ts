import * as z from "zod";
import { addIssue, checkAnnee, ISSUE_CODES, ParseError } from "../issues.js";
import type { Context } from "../context.js";
import type { EnumValues, Override } from "../utils.js";
import { annee } from "../common/common.js";
import { AppartementSchema } from "./batiment.appartement.js";

export const TypeBatiment = {
	maison: "maison",
	immeuble: "immeuble",
} as const;

export type TypeBatiment = EnumValues<typeof TypeBatiment>;

export const CodeDepartement = {
	"01": "01",
	"02": "02",
	"03": "03",
	"04": "04",
	"05": "05",
	"06": "06",
	"07": "07",
	"08": "08",
	"09": "09",
	"10": "10",
	"11": "11",
	"12": "12",
	"13": "13",
	"14": "14",
	"15": "15",
	"16": "16",
	"17": "17",
	"18": "18",
	"19": "19",
	"2A": "2A",
	"2B": "2B",
	"21": "21",
	"22": "22",
	"23": "23",
	"24": "24",
	"25": "25",
	"26": "26",
	"27": "27",
	"28": "28",
	"29": "29",
	"30": "30",
	"31": "31",
	"32": "32",
	"33": "33",
	"34": "34",
	"35": "35",
	"36": "36",
	"37": "37",
	"38": "38",
	"39": "39",
	"40": "40",
	"41": "41",
	"42": "42",
	"43": "43",
	"44": "44",
	"45": "45",
	"46": "46",
	"47": "47",
	"48": "48",
	"49": "49",
	"50": "50",
	"51": "51",
	"52": "52",
	"53": "53",
	"54": "54",
	"55": "55",
	"56": "56",
	"57": "57",
	"58": "58",
	"59": "59",
	"60": "60",
	"61": "61",
	"62": "62",
	"63": "63",
	"64": "64",
	"65": "65",
	"66": "66",
	"67": "67",
	"68": "68",
	"69": "69",
	"70": "70",
	"71": "71",
	"72": "72",
	"73": "73",
	"74": "74",
	"75": "75",
	"76": "76",
	"77": "77",
	"78": "78",
	"79": "79",
	"80": "80",
	"81": "81",
	"82": "82",
	"83": "83",
	"84": "84",
	"85": "85",
	"86": "86",
	"87": "87",
	"88": "88",
	"89": "89",
	"90": "90",
	"91": "91",
	"92": "92",
	"93": "93",
	"94": "94",
	"95": "95",
} as const;

export type CodeDepartement = EnumValues<typeof CodeDepartement>;

/**
 * TODO: implémenter validation de l'adresse depuis la Base Adresse Nationale
 */
const AdresseSchema = z
	.object({
		ban_id: z.string().nullable(),
		nom: z.string(),
		code_postal: z.string().regex(/^\d{5}$/),
		code_insee: z.string().regex(/^\d[A-Z0-9]\d{3}$/),
		commune: z.string(),
	})
	.meta({ title: "Adresse" });

export type AdresseSchema = z.infer<typeof AdresseSchema>;
export type Adresse = AdresseSchema & {
	code_departement: CodeDepartement;
};

const _BatimentSchema = z.object({
	type: z.enum(TypeBatiment).meta({ title: "Type de bâtiment" }),
	annee_construction: annee.meta({ title: "Année de construction" }),
	annee_renovation: annee.nullable().meta({ title: "Année de rénovation" }),
	altitude: z
		.number()
		.int()
		.gte(-1000)
		.lte(10000)
		.meta({ title: "Altitude", unit: "m" }),
	logements: z.number().int().gte(1).meta({ title: "Nombre de logements" }),
	niveaux: z.number().int().gte(1).meta({ title: "Nombre de niveaux" }),
	surface_habitable: z
		.number()
		.positive()
		.meta({ title: "Surface habitable", unit: "m²" }),
	hauteur_sous_plafond: z
		.number()
		.positive()
		.meta({ title: "Hauteur sous plafond", unit: "m" }),
	materiaux_anciens: z.boolean().meta({ title: "Matériaux anciens" }),
	rnb_id: z.string().nullable().meta({
		title: "Identifiant RNB",
		description:
			"Identifiant du bâtiment dans le Référentiel National des Bâtiments",
	}),
	adresse: AdresseSchema,
	appartements_visites: z
		.array(AppartementSchema)
		.meta({ title: "Appartements visités" }),
});

const MaisonSchema = _BatimentSchema.extend({
	type: _BatimentSchema.shape.type.extract([TypeBatiment.maison]),
	logements: z.literal([1, 2]),
	appartements_visites: z.array(z.never()),
});

const ImmeubleSchema = _BatimentSchema.extend({
	type: _BatimentSchema.shape.type.extract([TypeBatiment.immeuble]),
	logements: z.number().int().gte(3),
});

export const BatimentSchema = z
	.discriminatedUnion("type", [MaisonSchema, ImmeubleSchema])
	.meta({ title: "Bâtiment" });

export type BatimentSchema = z.infer<typeof BatimentSchema>;
export type MaisonSchema = z.infer<typeof MaisonSchema>;
export type ImmeubleSchema = z.infer<typeof ImmeubleSchema>;

export type Batiment = Maison | Immeuble;
export type Maison = Override<MaisonSchema, { adresse: Adresse }>;
export type Immeuble = Override<ImmeubleSchema, { adresse: Adresse }>;

export const isMaison = (value: Batiment): value is Maison => {
	return value.type === TypeBatiment.maison;
};

export const isImmeuble = (value: Batiment): value is Immeuble => {
	return value.type === TypeBatiment.immeuble;
};

/**
 * Règles:
 * - L'année de construction doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - L'année de rénovation doit être supérieure ou égale à l'année de construction
 * - L'année de rénovation doit être inférieure ou égale à l'année d'établissement du diagnostic
 * - L'adresse doit être située dans un département métropolitain
 */
export const parseBatiment = (val: BatimentSchema, ctx: Context): Batiment => {
	const { annee_visite, issues, path } = ctx;

	if (val.annee_construction > annee_visite) {
		addIssue({
			issues,
			code: ISSUE_CODES.UNPROCESSABLE,
			path: [...path, "annee_construction"],
			message:
				"L'année de construction doit être inférieure ou égale à l'année d'établissement du diagnostic",
		});
	}

	checkAnnee(val.annee_renovation, {
		...ctx,
		path: [...path, "annee_renovation"],
	});

	const r = z
		.enum(CodeDepartement)
		.safeParse(val.adresse.code_insee.slice(0, 2));

	if (!r.success) {
		addIssue({
			issues,
			code: ISSUE_CODES.UNPROCESSABLE,
			path: [...path, "adresse", "code_insee"],
			message: r.error.message,
		});

		throw new ParseError();
	}

	return { ...val, adresse: { ...val.adresse, code_departement: r.data } };
};
