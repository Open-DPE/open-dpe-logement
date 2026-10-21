import * as z from "zod";
import { Consommation } from "../common/types.js";
import { Emetteur, EmetteurPerformance } from "./emetteur/types.js";
import { Generateur, GenerateurPerformance } from "./generateur/types.js";
import { Installation, InstallationPerformance } from "./installation/types.js";
import { Cascade } from "./cascade/types.js";

import {
	isChaudiereCombustion,
	isPacHybride,
	isGenerateurCentral,
	isGenerateurDivise,
} from "./generateur/guards.js";

const _Chauffage = z.object({
	emetteurs: z.array(Emetteur),
	generateurs: z.array(Generateur).min(1),
	installations: z.array(Installation).min(1),
	cascades: z.array(Cascade),
});

const refine = (val: Chauffage, ctx: z.RefinementCtx) => {
	const seen: string[] = [];
	val.cascades.forEach((cascade, cascadeIndex) => {
		let collectif: null | boolean = null;
		cascade.generateurs.forEach((generateurId, generateurIndex) => {
			const generateur = val.generateurs.find((g) => g.id === generateurId);
			const path = ["cascades", cascadeIndex, "generateurs", generateurIndex];

			if (!generateur) {
				ctx.addIssue({
					code: "custom",
					path,
					message: "Le générateur n'existe pas.",
				});
				return;
			}

			if (null === collectif)
				collectif = generateur.position.generateur_collectif;
			else if (collectif !== generateur.position.generateur_collectif) {
				ctx.addIssue({
					code: "custom",
					path,
					message: `Une cascade ne peut pas mélanger des générateurs collectifs et non collectifs.`,
				});
			}

			if (!isChaudiereCombustion(generateur) && !isPacHybride(generateur)) {
				ctx.addIssue({
					code: "custom",
					path,
					message: `Une cascade ne peut contenir que des générateurs à combustion ou des PAC hybrides.`,
				});
			}

			if (seen.includes(generateurId)) {
				ctx.addIssue({
					code: "custom",
					path,
					message: "Un générateur ne peut pas être dans plusieurs cascades",
				});
			} else {
				seen.push(generateurId);
			}
		});
	});

	val.installations.forEach((installation, installationIndex) => {
		installation.systemes.forEach((systeme, systemeIndex) => {
			const path = [
				"installations",
				installationIndex,
				"systemes",
				systemeIndex,
			];

			const generateur = val.generateurs.find(
				(g) => g.id === systeme.generateur_id,
			);

			if (!generateur) {
				ctx.addIssue({
					code: "custom",
					path,
					message: `Le générateur référencé par le système n'existe pas.`,
				});
			}
			if (
				generateur &&
				systeme.type === "central" &&
				!isGenerateurCentral(generateur)
			) {
				ctx.addIssue({
					code: "custom",
					path,
					message: `Le générateur référencé par le système central n'est pas un générateur central.`,
				});
			} else if (
				generateur &&
				systeme.type === "divise" &&
				!isGenerateurDivise(generateur)
			) {
				ctx.addIssue({
					code: "custom",
					path,
					message: `Le générateur référencé par le système divisé n'est pas un générateur divisé.`,
				});
			}

			if (systeme.reseau) {
				systeme.reseau.emissions.forEach((emission, emissionIndex) => {
					if (!val.emetteurs.some((e) => e.id === emission.emetteur_id)) {
						ctx.addIssue({
							code: "custom",
							path: [
								...path,
								"reseau",
								"emissions",
								emissionIndex,
								"emetteur_id",
							],
							message: `L'émetteur n'existe pas.`,
						});
					}
				});
			}
		});
	});
};

export const Chauffage = _Chauffage.superRefine(refine);

export const ChauffagePerformance = _Chauffage
	.extend({
		generateurs: z.array(GenerateurPerformance).min(1),
		installations: z.array(InstallationPerformance).min(1),
		emetteurs: z.array(EmetteurPerformance).min(1),
		data: z.object({
			consommations: z.array(Consommation),
			bch: z.number(),
			bch_hp: z.number(),
			pch: z.number(),
			f: z.number(),
			as: z.number(),
			ai: z.number(),
			qgen: z.number(),
			qgen_rec: z.number(),
			effet_joule: z.boolean(),
			surface_thermique: z.number(),
		}),
	})
	.superRefine(refine);

export type Chauffage = z.infer<typeof Chauffage>;
export type ChauffagePerformance = z.infer<typeof ChauffagePerformance>;
