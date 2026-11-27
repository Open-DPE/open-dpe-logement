import * as z from "zod";
import {
	type Context,
	checkAnneeConstruction,
	checkAnneeVisite,
	checkUniqueReferences,
} from "../parser.js";
import { type EnumValues, type Override, parseSchema } from "../utils.js";
import { annee } from "../common/common.js";
import { AppartementDto } from "./batiment.appartement.js";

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
const AdresseDto = z
	.object({
		ban_id: z.string().nullable(),
		nom: z.string(),
		code_postal: z.string().regex(/^\d{5}$/),
		code_insee: z
			.string()
			.regex(/^\d[A-Z0-9]\d{3}$/)
			.refine(
				(val) => z.enum(CodeDepartement).safeParse(val.slice(0, 2)).success,
				{ message: "code INSEE hors des départements métropolitains" },
			)
			.meta({ description: "Code INSEE d'un département métropolitain" }),
		commune: z.string(),
	})
	.meta({ title: "Adresse" });

export type AdresseDto = z.infer<typeof AdresseDto>;
export type Adresse = AdresseDto & {
	code_departement: CodeDepartement;
};

const BatimentBaseDto = z.object({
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
	adresse: AdresseDto,
	appartements_visites: z
		.array(AppartementDto)
		.superRefine(checkUniqueReferences)
		.meta({
			title: "Appartements visités",
			description: "Références des appartements visités uniques",
		}),
});

const MaisonDto = BatimentBaseDto.extend({
	type: BatimentBaseDto.shape.type.extract([TypeBatiment.maison]),
	logements: z.literal([1, 2]),
	appartements_visites: z.array(z.never()),
});

const ImmeubleDto = BatimentBaseDto.extend({
	type: BatimentBaseDto.shape.type.extract([TypeBatiment.immeuble]),
	logements: z.number().int().gte(3),
});

export const BatimentDto = z
	.discriminatedUnion("type", [MaisonDto, ImmeubleDto])
	.superRefine((val, ctx) =>
		checkAnneeConstruction(val.annee_renovation, val.annee_construction, {
			path: ["annee_renovation"],
			addIssue: ctx.addIssue,
		}),
	)
	.meta({
		title: "Bâtiment",
		description:
			"Année de rénovation supérieure ou égale à l'année de construction",
	});

export type BatimentDto = z.infer<typeof BatimentDto>;
export type MaisonDto = z.infer<typeof MaisonDto>;
export type ImmeubleDto = z.infer<typeof ImmeubleDto>;

export type Batiment = Maison | Immeuble;
export type Maison = Override<MaisonDto, { adresse: Adresse }>;
export type Immeuble = Override<ImmeubleDto, { adresse: Adresse }>;

export function isMaison(value: BatimentDto): value is MaisonDto;
export function isMaison(value: Batiment): value is Maison;
export function isMaison(
	value: Batiment | BatimentDto,
): value is Maison | MaisonDto {
	return value.type === TypeBatiment.maison;
}

export function isImmeuble(value: BatimentDto): value is ImmeubleDto;
export function isImmeuble(value: Batiment): value is Immeuble;
export function isImmeuble(
	value: Batiment | BatimentDto,
): value is Immeuble | ImmeubleDto {
	return value.type === TypeBatiment.immeuble;
}

// Le code INSEE est contrôlé par le schéma : un code invalide a déjà produit une issue.
const parseAdresse = (val: AdresseDto): Adresse => {
	const code_departement = z
		.enum(CodeDepartement)
		.safeParse(val.code_insee.slice(0, 2));

	if (!code_departement.success) return z.NEVER;
	return { ...val, code_departement: code_departement.data };
};

/**
 * Valide un bâtiment, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseBatimentDto = (val: unknown): BatimentDto =>
	parseSchema(val, BatimentDto);

/**
 * @assert année de construction inférieure ou égale à l'année de visite
 * @assert année de rénovation inférieure ou égale à l'année de visite
 */
export const parseBatiment = (val: BatimentDto, ctx: Context): Batiment => {
	checkAnneeVisite(val.annee_construction, {
		...ctx,
		path: [...ctx.path, "annee_construction"],
	});
	checkAnneeVisite(val.annee_renovation, {
		...ctx,
		path: [...ctx.path, "annee_renovation"],
	});

	return {
		...val,
		adresse: parseAdresse(val.adresse),
	};
};
