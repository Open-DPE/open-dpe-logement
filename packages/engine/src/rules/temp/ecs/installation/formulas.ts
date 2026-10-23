import { abaques } from "@open-dpe-logement/engine-abaques";
import * as models from "@open-dpe-logement/schemas";
import type { InstallationInput } from "./input.js";
import type * as climat from "../../climat/formulas.js";
import type * as ecs from "../formulas.js";
import type * as systeme from "../systeme/formulas.js";
import { ValeurForfaitaireError } from "../../temp/errors.js";

/**
 * @returns Besoins d'eau chaude sanitaire proratisés à l'installation en kWh/mois
 */
export function calcule_becs(props: {
	becs: ReturnType<typeof ecs.calcule_becs>;
	rdim: ReturnType<typeof calcule_rdim>;
}): models.ParMois<number> {
	const { rdim } = props;
	return models.common.createParMois((mois) => props.becs[mois] * rdim);
}

/**
 * @returns Consommations des auxiliaires de distribution de l'installation d'eau chaude sanitaire en kWh/an
 */
export function calcule_caux_dist(props: {
	caux_dist: ReturnType<typeof systeme.calcule_caux_dist>[];
}): number {
	return props.caux_dist.reduce((acc, val) => acc + val, 0);
}

/**
 * @returns Ratio de dimensionnement de l'installation d'eau chaude sanitaire
 */
export function calcule_rdim(
	props: Pick<
		InstallationInput,
		"surface_installation" | "surface_installations"
	>,
): number {
	const { surface_installation, surface_installations } = props;
	return surface_installations > 0
		? surface_installation / surface_installations
		: 0;
}

/**
 * @returns Facteur de couverture solaire de l'installation d'eau chaude sanitaire
 */
export function calcule_fecs(
	props: Pick<InstallationInput, "type_batiment" | "solaire"> & {
		zone_climatique: ReturnType<typeof climat.calcule_zone_climatique>;
	},
): number {
	if (!props.solaire.presence_solaire) return 0;
	if (props.solaire.fecs_saisi) return props.solaire.fecs_saisi;
	const abaque = abaques.ecs.fecs;
	const query = {
		zone_climatique: props.zone_climatique,
		type_batiment: props.type_batiment,
		usage_solaire: props.solaire.usage_solaire,
		anciennete_installation: props.solaire.anciennete_solaire,
	};
	const match = abaque.search(query, abaque.load()).at(0);
	if (!match) throw new ValeurForfaitaireError(query);
	return match.fecs;
}

/**
 * @returns Pertes de distribution d'eau chaude sanitaire en Wh/an
 */
export function calcule_qdw(props: {
	qdw_ind_vc: ReturnType<typeof calcule_qdw_ind_vc>;
	qdw_col_vc: ReturnType<typeof calcule_qdw_col_vc>;
	qdw_col_hvc: ReturnType<typeof calcule_qdw_col_hvc>;
}): number {
	const { qdw_ind_vc, qdw_col_vc, qdw_col_hvc } = props;
	return qdw_ind_vc + qdw_col_vc + qdw_col_hvc;
}

/**
 * @returns Pertes de distribution individuelle en volume chauffé de l'installation d'eau chaude sanitaire en Wh/an
 */
export function calcule_qdw_ind_vc(
	props: Pick<InstallationInput, "surface_installation" | "nombre_systemes"> & {
		becs: ReturnType<typeof ecs.calcule_becs>;
	},
): number {
	const { surface_installation, nombre_systemes } = props;
	const becs = models.common.reduceParMois(props.becs) * 1000;
	const rat = 1 / nombre_systemes;
	const lvc = 0.2 * surface_installation * rat;
	return ((0.5 * lvc) / surface_installation) * becs;
}

/**
 * @returns Pertes de distribution collective en volume chauffé en Wh/an
 */
export function calcule_qdw_col_vc(
	props: Pick<InstallationInput, "reseau_collectif"> & {
		becs: ReturnType<typeof ecs.calcule_becs>;
	},
): number {
	const { reseau_collectif } = props;
	const becs = models.common.reduceParMois(props.becs) * 1000;
	return reseau_collectif ? becs * 0.112 : 0;
}

/**
 * @returns Pertes de distribution collective hors du volume chauffé en Wh/an
 */
export function calcule_qdw_col_hvc(
	props: Pick<InstallationInput, "reseau_collectif"> & {
		becs: ReturnType<typeof ecs.calcule_becs>;
	},
): number {
	const { reseau_collectif } = props;
	const becs = models.common.reduceParMois(props.becs) * 1000;
	return reseau_collectif ? becs * 0.028 : 0;
}
