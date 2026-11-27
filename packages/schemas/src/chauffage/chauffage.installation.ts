import * as z from "zod";
import { type Context, checkAnnee, checkUniqueReferences } from "../parser.js";
import { type EnumValues, type Override, parseSchema } from "../utils.js";
import { reference, description, annee } from "../common/common.js";
import { type Systeme, SystemeDto, parseSysteme } from "./chauffage.systeme.js";

export const TypeRegulation = {
	absent: "absent",
	sans_detection_presence: "sans_detection_presence",
	avec_detection_presence: "avec_detection_presence",
} as const;

export type TypeRegulation = EnumValues<typeof TypeRegulation>;

export const TypeProgrammation = {
	absent: "absent",
	central_sans_minimum_temperature: "central_sans_minimum_temperature",
	central_avec_minimum_temperature: "central_avec_minimum_temperature",
} as const;

export type TypeProgrammation = EnumValues<typeof TypeProgrammation>;

export const UsageSolaire = {
	chauffage: "chauffage",
	chauffage_ecs: "chauffage_ecs",
} as const;

export type UsageSolaire = EnumValues<typeof UsageSolaire>;

const SolaireThermiqueDto = z.object({
	usage: z.enum(UsageSolaire).meta({ title: "Usage solaire" }),
	annee_installation: annee.nullable().meta({ title: "Année d'installation" }),
	fch: z
		.number()
		.min(0)
		.max(1)
		.nullable()
		.meta({ title: "Facteur de couverture solaire connu et justifié" }),
});

export type SolaireThermiqueDto = z.infer<typeof SolaireThermiqueDto>;

export const InstallationDto = z
	.object({
		reference,
		description,
		surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
		regulation: z
			.enum(TypeRegulation)
			.meta({ title: "Type de régulation zonale" }),
		programmation: z
			.enum(TypeProgrammation)
			.meta({ title: "Type de programmation centrale" }),
		comptage_individuel: z.boolean().meta({ title: "Comptage individuel" }),
		solaire_thermique: SolaireThermiqueDto.nullable().meta({
			title: "Solaire thermique",
		}),
		systemes: z
			.array(SystemeDto)
			.min(1)
			.superRefine(checkUniqueReferences)
			.meta({
				title: "Systèmes",
				description: "Références des systèmes uniques",
			}),
	})
	.meta({ title: "Installation" });

export type InstallationDto = z.infer<typeof InstallationDto>;
export type Installation = Override<InstallationDto, { systemes: Systeme[] }>;

/**
 * @assert année d'installation du solaire thermique supérieure ou égale à l'année de construction du bâtiment
 * @assert année d'installation du solaire thermique inférieure ou égale à l'année de visite
 */
export const parseInstallation = (
	val: InstallationDto,
	ctx: Context,
): Installation => {
	checkAnnee(val.solaire_thermique?.annee_installation, {
		...ctx,
		path: [...ctx.path, "solaire_thermique", "annee_installation"],
	});

	return {
		...val,
		systemes: val.systemes.map((systeme, index) =>
			parseSysteme(systeme, { ...ctx, path: [...ctx.path, "systemes", index] }),
		),
	};
};

/**
 * Valide une installation de chauffage, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseInstallationDto = (val: unknown): InstallationDto =>
	parseSchema(val, InstallationDto);
