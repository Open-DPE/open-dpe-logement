import * as z from "zod";
import { type Context, checkUniqueReferences } from "../parser.js";
import type { Override, EnumValues } from "../utils.js";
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
		emetteurs: z.array(EmetteurDto).meta({ title: "Émetteurs" }),
		cascades: z.array(CascadeDto).meta({ title: "Cascades" }),
		installations: z
			.array(InstallationDto)
			.min(1)
			.meta({ title: "Installations" }),
	})
	.meta({ title: "Chauffage" });

export type ChauffageDto = z.infer<typeof ChauffageDto>;

export type Chauffage = Override<
	ChauffageDto,
	{
		cascades: Cascade[];
		installations: Installation[];
	}
>;

/**
 * @assert références des cascades uniques
 * @assert références des émetteurs uniques
 * @assert références des installations uniques
 */
export const parseChauffage = (val: ChauffageDto, ctx: Context): Chauffage => {
	checkUniqueReferences(val.cascades, {
		path: [...ctx.path, "cascades"],
		addIssue: ctx.addIssue,
	});
	checkUniqueReferences(val.emetteurs, {
		path: [...ctx.path, "emetteurs"],
		addIssue: ctx.addIssue,
	});
	checkUniqueReferences(val.installations, {
		path: [...ctx.path, "installations"],
		addIssue: ctx.addIssue,
	});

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
