import * as z from "zod";
import {
	type Context,
	checkEntityExists,
	checkUniqueReferences,
} from "../parser.js";
import { type Override, type EnumValues, parseSchema } from "../utils.js";
import { EmetteurDto, parseEmetteur } from "./chauffage.emetteur.js";
import { type Cascade, CascadeDto, parseCascade } from "./chauffage.cascade.js";
import {
	type Installation,
	InstallationDto,
	parseInstallation,
} from "./chauffage.installation.js";

export const TauxCharge = {
	"5": 5,
	"15": 15,
	"25": 25,
	"35": 35,
	"45": 45,
	"55": 55,
	"65": 65,
	"75": 75,
	"85": 85,
	"95": 95,
} as const;

export type TauxCharge = EnumValues<typeof TauxCharge>;

export const TypeChauffage = {
	central: "central",
	divise: "divise",
} as const;

export type TypeChauffage = EnumValues<typeof TypeChauffage>;

export const ChauffageDto = z
	.object({
		emetteurs: z.array(EmetteurDto).superRefine(checkUniqueReferences).meta({
			title: "Émetteurs",
			description: "Références des émetteurs uniques",
		}),
		cascades: z.array(CascadeDto).superRefine(checkUniqueReferences).meta({
			title: "Cascades",
			description: "Références des cascades uniques",
		}),
		installations: z
			.array(InstallationDto)
			.min(1)
			.superRefine(checkUniqueReferences)
			.meta({
				title: "Installations",
				description: "Références des installations uniques",
			}),
	})
	.superRefine((val, ctx) =>
		val.installations.forEach((installation, i) =>
			installation.systemes.forEach((systeme, j) => {
				if (!systeme.reseau || !("emissions" in systeme.reseau)) return;
				systeme.reseau.emissions.forEach((emission, k) =>
					checkEntityExists(emission.reference_emetteur, val.emetteurs, {
						path: [
							"installations",
							i,
							"systemes",
							j,
							"reseau",
							"emissions",
							k,
							"reference_emetteur",
						],
						addIssue: ctx.addIssue,
					}),
				);
			}),
		),
	)
	.meta({
		title: "Chauffage",
		description:
			"Références des émetteurs des systèmes pointant vers des émetteurs existants",
	});

export type ChauffageDto = z.infer<typeof ChauffageDto>;

export type Chauffage = Override<
	ChauffageDto,
	{
		cascades: Cascade[];
		installations: Installation[];
	}
>;

export const parseChauffage = (val: ChauffageDto, ctx: Context): Chauffage => {
	return {
		cascades: val.cascades.map((cascade, index) =>
			parseCascade(cascade, {
				...ctx,
				path: [...ctx.path, "cascades", index],
			}),
		),
		emetteurs: val.emetteurs.map((emetteur, index) =>
			parseEmetteur(emetteur, {
				...ctx,
				path: [...ctx.path, "emetteurs", index],
			}),
		),
		installations: val.installations.map((installation, index) =>
			parseInstallation(installation, {
				...ctx,
				path: [...ctx.path, "installations", index],
			}),
		),
	};
};

/**
 * Valide le chauffage, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseChauffageDto = (val: unknown): ChauffageDto =>
	parseSchema(val, ChauffageDto);
