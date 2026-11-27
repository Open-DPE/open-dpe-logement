import * as z from "zod";
import { type Context, checkAnnee, checkUniqueReferences } from "../parser.js";
import { type EnumValues, type Override, parseSchema } from "../utils.js";
import { reference, description, annee } from "../common/common.js";
import { type Systeme, SystemeDto, parseSysteme } from "./ecs.systeme.js";

export const UsageSolaire = {
	ecs: "ecs",
	chauffage_ecs: "chauffage_ecs",
} as const;

export type UsageSolaire = EnumValues<typeof UsageSolaire>;

const SolaireThermiqueDto = z.object({
	usage: z.enum(UsageSolaire).meta({ title: "Usage solaire" }),
	annee_installation: annee.nullable().meta({ title: "Année d'installation" }),
	fecs: z
		.number()
		.gte(0)
		.lte(1)
		.nullable()
		.meta({ title: "Facteur de couverture solaire connu et justifié" }),
});

export type SolaireThermiqueDto = z.infer<typeof SolaireThermiqueDto>;
export type SolaireThermique = SolaireThermiqueDto;

export const InstallationDto = z
	.object({
		reference,
		description,
		surface: z.number().positive().meta({ title: "Surface", unit: "m²" }),
		solaire_thermique: SolaireThermiqueDto.nullable().meta({
			title: "Solaire thermique",
		}),
		systemes: z
			.array(SystemeDto)
			.min(1)
			.max(2)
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
 * Valide une installation d'eau chaude sanitaire, sans les règles qui dépendent du reste du diagnostic.
 * @throws {ValidationError}
 */
export const parseInstallationDto = (val: unknown): InstallationDto =>
	parseSchema(val, InstallationDto);
