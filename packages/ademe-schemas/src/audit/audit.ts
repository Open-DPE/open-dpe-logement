import * as z from "zod";
import { ValidationError } from "../errors.js";
import * as common from "../common/common.js";
import * as v20 from "./audit.v2.0.js";
import * as v21 from "./audit.v2.1.js";
import * as v22 from "./audit.v2.2.js";
import * as v23 from "./audit.v2.3.js";
import * as v24 from "./audit.v2.4.js";
import * as v25 from "./audit.v2.5.js";

export const Audit = z.discriminatedUnion("enum_version_audit_id", [
	v20.Audit,
	v21.Audit,
	v22.Audit,
	v23.Audit,
	v24.Audit,
	v25.Audit,
]);

export type Audit = z.infer<typeof Audit>;

export type Adresse = v20.Adresse | common.Adresse;

export type Geolocalisation =
	v20.Geolocalisation | v21.Geolocalisation | common.Geolocalisation;

export type Administratif =
	| v20.Administratif
	| v21.Administratif
	| v22.Administratif
	| v23.Administratif
	| v24.Administratif
	| v25.Administratif;

export type DescriptionDuBien =
	v20.DescriptionDuBien | v21.DescriptionDuBien | common.DescriptionDuBien;

export type DescriptifEquipements =
	v20.DescriptifEquipements | common.DescriptifEquipements;

export type VueEnsembleLogement =
	| v20.VueEnsembleLogement
	| v21.VueEnsembleLogement
	| common.VueEnsembleLogement;

export type RecommandationScenario =
	| v20.RecommandationScenario
	| v21.RecommandationScenario
	| common.RecommandationScenario;

export type ExpertiseAuditeur =
	v20.ExpertiseAuditeur | v21.ExpertiseAuditeur | common.ExpertiseAuditeur;

export type PlancherHaut =
	v20.PlancherHaut | v21.PlancherHaut | v23.PlancherHaut | common.PlancherHaut;

export type PlancherBas =
	v20.PlancherBas | v21.PlancherBas | v23.PlancherBas | common.PlancherBas;

export type Mur = v20.Mur | v21.Mur | v23.Mur | common.Mur;

export type Enveloppe =
	v20.Enveloppe | v21.Enveloppe | v23.Enveloppe | common.Enveloppe;

export type Climatisation =
	| v20.Climatisation
	| v21.Climatisation
	| v23.Climatisation
	| v24.Climatisation
	| common.Climatisation;

export type CaracteristiqueGenerale =
	| v20.CaracteristiqueGenerale
	| v21.CaracteristiqueGenerale
	| common.CaracteristiqueGenerale;

export type Travaux = v20.Travaux | common.Travaux;

export type TravauxInduits = v20.TravauxInduits | common.TravauxInduits;

export type EtapeTravaux = v20.EtapeTravaux | common.EtapeTravaux;

export type Logement =
	v20.Logement | v21.Logement | v23.Logement | v24.Logement | common.Logement;

export const isAuditv20 = (value: Audit): value is v20.Audit =>
	value.administratif.enum_version_audit_id === "2.0";

export const isAuditv21 = (value: Audit): value is v21.Audit =>
	value.administratif.enum_version_audit_id === "2.1";

export const isAuditv22 = (value: Audit): value is v22.Audit =>
	value.administratif.enum_version_audit_id === "2.2";

export const isAuditv23 = (value: Audit): value is v23.Audit =>
	value.administratif.enum_version_audit_id === "2.3";

export const isAuditv24 = (value: Audit): value is v24.Audit =>
	value.administratif.enum_version_audit_id === "2.4";

export const isAuditv25 = (value: Audit): value is v25.Audit =>
	value.administratif.enum_version_audit_id === "2.5";

/**
 * Valide un audit selon le schéma de la version qu'il déclare.
 *
 * @throws {ValidationError}
 */
export function parseAudit(data: unknown): Audit {
	const result = Audit.safeParse(injectVersion(data));
	if (!result.success) throw new ValidationError(result.error);
	return result.data;
}

/**
 * Copie `administratif.enum_version_audit_id` à la racine, où il sert de
 * discriminant. Une donnée sans version est retournée telle quelle : la
 * validation la rejette.
 */
function injectVersion(data: unknown): unknown {
	if (!isObject(data)) return data;

	const administratif = data["administratif"];
	if (!isObject(administratif)) return data;
	if (!("enum_version_audit_id" in administratif)) return data;

	return {
		...data,
		enum_version_audit_id: administratif["enum_version_audit_id"],
	};
}

const isObject = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null && !Array.isArray(value);
