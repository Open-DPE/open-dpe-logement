import * as z from "zod";
import { type Context, checkAnnee, checkEntityExists } from "../parser.js";
import type { Baie } from "./enveloppe.baie.js";
import type { Mur, MurDto } from "./enveloppe.mur.js";
import type { PlancherBas, PlancherBasDto } from "./enveloppe.plancher-bas.js";
import type {
	PlancherHaut,
	PlancherHautDto,
} from "./enveloppe.plancher-haut.js";
import type { Porte } from "./enveloppe.porte.js";

import {
	type PositionDto,
	type PositionLiee,
	TypeParoi,
} from "./enveloppe.paroi.common.js";

export type Paroi = Mur | Baie | Porte | PlancherBas | PlancherHaut;

export const isBaie = (value: Paroi): value is Baie =>
	value._kind === TypeParoi.baie;

export const isMur = (value: Paroi): value is Mur =>
	value._kind === TypeParoi.mur;

export const isPorte = (value: Paroi): value is Porte =>
	value._kind === TypeParoi.porte;

export const isPlancherBas = (value: Paroi): value is PlancherBas =>
	value._kind === TypeParoi.plancher_bas;

export const isPlancherHaut = (value: Paroi): value is PlancherHaut =>
	value._kind === TypeParoi.plancher_haut;

/**
 * @assert référence du local non chauffé pointe vers un local non chauffé existant
 */
export const parsePosition = <P extends PositionDto>(
	val: P,
	ctx: Context,
): PositionLiee<P> => {
	const { reference_local_non_chauffe } = val;

	// Assertions : TypeScript ne résout pas un type conditionnel sur un `P` générique.
	if (reference_local_non_chauffe === null)
		return { ...val, local_non_chauffe: null } as PositionLiee<P>;

	const local_non_chauffe = checkEntityExists(
		reference_local_non_chauffe,
		ctx.payload.enveloppe.locaux_non_chauffes,
		{
			...ctx,
			path: [...ctx.path, "reference_local_non_chauffe"],
		},
	);

	if (!local_non_chauffe) return z.NEVER;

	return { ...val, local_non_chauffe } as PositionLiee<P>;
};

/**
 * @assert année de construction supérieure ou égale à l'année de construction du bâtiment
 * @assert année de construction inférieure ou égale à l'année de visite
 * @assert année de rénovation supérieure ou égale à l'année de construction de la paroi
 * @assert année de rénovation inférieure ou égale à l'année de visite
 * @assert année d'isolation supérieure ou égale à l'année de construction du bâtiment
 * @assert année d'isolation supérieure ou égale à l'année de construction de la paroi
 * @assert année d'isolation supérieure ou égale à l'année de rénovation de la paroi
 * @assert année d'isolation inférieure ou égale à l'année de visite
 */
export const parseParoiOpaque = (
	val: MurDto | PlancherBasDto | PlancherHautDto,
	ctx: Context,
): void => {
	checkAnnee(val.annee_construction, {
		...ctx,
		path: [...ctx.path, "annee_construction"],
	});
	checkAnnee(val.annee_renovation, {
		...ctx,
		path: [...ctx.path, "annee_renovation"],
	});

	if (
		val.annee_construction &&
		val.annee_renovation &&
		val.annee_renovation < val.annee_construction
	) {
		ctx.addIssue({
			code: "too_small",
			origin: "number",
			minimum: val.annee_construction,
			path: [...ctx.path, "annee_renovation"],
			message:
				"année de rénovation inférieure à l'année de construction de la paroi",
		});
	}

	if (val.isolation.etat && val.isolation.annee_installation) {
		checkAnnee(val.isolation.annee_installation, {
			...ctx,
			path: [...ctx.path, "isolation", "annee_installation"],
		});

		const compare = val.annee_renovation ?? val.annee_construction;
		if (compare && val.isolation.annee_installation < compare) {
			ctx.addIssue({
				code: "too_small",
				origin: "number",
				minimum: compare,
				path: [...ctx.path, "isolation", "annee_installation"],
				message:
					"année d'isolation inférieure à l'année de construction ou de rénovation de la paroi",
			});
		}
	}
};
