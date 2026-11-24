import * as z from "zod";
import { ValidationError } from "../errors.js";
import * as common from "../common/common.js";
import * as source from "./dpe.common.js";
import * as v2 from "./dpe.v2.js";
import * as v22 from "./dpe.v2.2.js";
import * as v23 from "./dpe.v2.3.js";
import * as v24 from "./dpe.v2.4.js";
import * as v25 from "./dpe.v2.5.js";
import * as v26 from "./dpe.v2.6.js";

export const DPE = z.discriminatedUnion("enum_version_id", [
	v2.DPE,
	v22.DPE,
	v23.DPE,
	v24.DPE,
	v25.DPE,
	v26.DPE,
]);

export type DPE = z.infer<typeof DPE>;

export type Logement =
	| v2.Logement
	| v22.Logement
	| v23.Logement
	| v24.Logement
	| v25.Logement
	| source.Logement;

export type Administratif =
	| v2.Administratif
	| v22.Administratif
	| v23.Administratif
	| v24.Administratif
	| v25.Administratif
	| v26.Administratif;

export type Geolocalisation =
	| v2.Geolocalisation
	| v22.Geolocalisation
	| v23.Geolocalisation
	| v24.Geolocalisation
	| common.Geolocalisation;

export type Adresse = v2.Adresse | v22.Adresse | common.Adresse;

export type CaracteristiqueGenerale =
	v2.CaracteristiqueGenerale | source.CaracteristiqueGenerale;

export type Meteo = v2.Meteo | common.Meteo;

export type Enveloppe =
	| v2.Enveloppe
	| v22.Enveloppe
	| v23.Enveloppe
	| v24.Enveloppe
	| source.Enveloppe;

export type Mur = v2.Mur | v22.Mur | v23.Mur | v24.Mur | source.Mur;

export type PlancherBas =
	| v2.PlancherBas
	| v22.PlancherBas
	| v23.PlancherBas
	| v24.PlancherBas
	| source.PlancherBas;

export type PlancherHaut =
	| v2.PlancherHaut
	| v22.PlancherHaut
	| v23.PlancherHaut
	| v24.PlancherHaut
	| source.PlancherHaut;

export type BaieVitree = v2.BaieVitree | v22.BaieVitree | source.BaieVitree;

export type Porte = v2.Porte | v22.Porte | source.Porte;

export type Ets = v2.Ets | source.Ets;

export type BaieEts = v2.BaieEts | source.BaieEts;

export type PontThermique = v2.PontThermique | source.PontThermique;

export type Ventilation = v2.Ventilation | source.Ventilation;

export type Climatisation =
	| v2.Climatisation
	| v22.Climatisation
	| v23.Climatisation
	| v24.Climatisation
	| v25.Climatisation
	| source.Climatisation;

export type InstallationEcs =
	v2.InstallationEcs | v22.InstallationEcs | source.InstallationEcs;

export type GenerateurEcs = v2.GenerateurEcs | source.GenerateurEcs;

export type InstallationChauffage =
	| v2.InstallationChauffage
	| v22.InstallationChauffage
	| source.InstallationChauffage;

export type GenerateurChauffage =
	v2.GenerateurChauffage | source.GenerateurChauffage;

export type EmetteurChauffage = v2.EmetteurChauffage | source.EmetteurChauffage;

export type ProductionElecEnr = v2.ProductionElecEnr | source.ProductionElecEnr;

export type LogementVisite =
	v2.LogementVisite | v22.LogementVisite | common.LogementVisite;

export const isDPEv2 = (value: DPE): value is v2.DPE =>
	value.administratif.enum_version_id === "2" ||
	value.administratif.enum_version_id === "2.1";

export const isDPEv22 = (value: DPE): value is v22.DPE =>
	value.administratif.enum_version_id === "2.2";

export const isDPEv23 = (value: DPE): value is v23.DPE =>
	value.administratif.enum_version_id === "2.3";

export const isDPEv24 = (value: DPE): value is v24.DPE =>
	value.administratif.enum_version_id === "2.4";

export const isDPEv25 = (value: DPE): value is v25.DPE =>
	value.administratif.enum_version_id === "2.5";

export const isDPEv26 = (value: DPE): value is v26.DPE =>
	value.administratif.enum_version_id === "2.6";

/**
 * Valide un DPE selon le schéma de la version qu'il déclare.
 *
 * @throws {ValidationError}
 */
export function parseDPE(data: unknown): DPE {
	const result = DPE.safeParse(injectVersion(data));
	if (!result.success) throw new ValidationError(result.error);
	return result.data;
}

/**
 * Copie `administratif.enum_version_id` à la racine, où il sert de
 * discriminant. Une donnée sans version est retournée telle quelle : la
 * validation la rejette.
 */
function injectVersion(data: unknown): unknown {
	if (!isObject(data)) return data;

	const administratif = data["administratif"];
	if (!isObject(administratif)) return data;
	if (!("enum_version_id" in administratif)) return data;

	return {
		...data,
		enum_version_id: administratif["enum_version_id"],
	};
}

const isObject = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null && !Array.isArray(value);
