import type { Context, InstallationChauffage } from "../context.js";
import { createReference } from "../utils.js";

import { mapGenerateurChauffage } from "../generateur/generateur.chauffage.js";

import { type CascadeDto } from "@open-dpe-logement/schemas/chauffage/cascade";
import {
	isChaudiereCombustion,
	isGenerateurInconnu,
	isPacHybride,
} from "@open-dpe-logement/schemas/generateur";

type Input = {
	value: InstallationChauffage;
	ctx: Context;
};

export const mapCascade = ({ value, ctx }: Input): CascadeDto | null => {
	const generateurs = mapGenerateurs({ value, ctx });
	return generateurs.length > 1
		? {
				reference: createReference(
					"cascade",
					value.index,
					value.donnee_entree.reference,
				),
				description: "Cascade",
				priorite: mapPriorite({ value, ctx }),
				generateurs,
			}
		: null;
};

const mapPriorite = ({ value, ctx }: Input): boolean =>
	ctx
		.generateur_chauffage_collection(value)
		.some(
			({ donnee_entree }) => donnee_entree.priorite_generateur_cascade === 1,
		) &&
	ctx
		.generateur_chauffage_collection(value)
		.some(
			({ donnee_entree }) => donnee_entree.priorite_generateur_cascade === 2,
		);

/**
 * Générateurs admis en cascade : chaudière à combustion, PAC hybride et
 * générateur inconnu.
 */
const mapGenerateurs = ({ value, ctx }: Input): string[] =>
	ctx
		.generateur_chauffage_collection(value)
		.map((generateur) =>
			mapGenerateurChauffage({
				value: generateur,
				ctx: { ...ctx, installation: value },
			}),
		)
		.filter((generateur) => generateur !== null)
		.filter(
			(generateur) =>
				isChaudiereCombustion(generateur) ||
				isPacHybride(generateur) ||
				isGenerateurInconnu(generateur),
		)
		.map(({ reference }) => reference);
