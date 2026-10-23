import * as z from "zod";
import { v4 as uuidv4 } from "uuid";
import { ConfortEte, Etiquette } from "./enums.js";
import { id, Consommation } from "../common/types.js";
import { ZoneClimatique } from "../common/enums.js";
import { Chauffage, ChauffagePerformance } from "../chauffage/types.js";
import { Ecs, EcsPerformance } from "../ecs/types.js";
import { Enveloppe, EnveloppePerformance } from "../enveloppe/types.js";
import { Production, ProductionPerformance } from "../production/types.js";
import {
	Refroidissement,
	RefroidissementPerformance,
} from "../refroidissement/types.js";
import { Ventilation, VentilationPerformance } from "../ventilation/types.js";
import { Batiment, BatimentPerformance } from "../batiment/types.js";

import type { Baie } from "../enveloppe/baie/types.js";
import type { Mur } from "../enveloppe/mur/types.js";
import type { PlancherBas } from "../enveloppe/plancher-bas/types.js";
import type { PlancherHaut } from "../enveloppe/plancher-haut/types.js";
import type { Porte } from "../enveloppe/porte/types.js";

import type { Emetteur as EmetteurChauffage } from "../chauffage/emetteur/types.js";
import type { Generateur as GenerateurChauffage } from "../chauffage/generateur/types.js";
import type { Generateur as GenerateurEcs } from "../ecs/generateur/types.js";
import type { Generateur as GenerateurRefroidissement } from "../refroidissement/generateur/types.js";
import type { Installation as InstallationVentilation } from "../ventilation/installation/types.js";

export const Logement = z.object({
	description: z.string(),
	surface_habitable: z.number().positive(),
	hauteur_sous_plafond: z.number().positive(),
});

export type Logement = z.infer<typeof Logement>;

const _Diagnostic = z.object({
	id: id,
	date: z.iso.date(),
	date_visite: z.iso.date(),
	date_etablissement: z.iso.date(),
	batiment: Batiment,
	logement: Logement.nullable(),
	enveloppe: Enveloppe,
	chauffage: Chauffage,
	ecs: Ecs,
	ventilation: Ventilation,
	refroidissement: Refroidissement,
	production: Production,
});

const refine = (val: Diagnostic, ctx: z.RefinementCtx) => {
	function checkAnneeConstructionRenovation(
		value: Mur | PlancherBas | PlancherHaut,
		path: (string | number)[],
	): void {
		if (
			value.annee_construction &&
			value.annee_construction < val.batiment.annee_construction
		) {
			ctx.addIssue({
				code: "custom",
				path: [...path, "annee_construction"],
				message:
					"L'année de construction ne peut pas être inférieure à l'année de construction du bâtiment.",
			});
		}
		if (
			value.annee_construction &&
			value.annee_construction > new Date(val.date_etablissement).getFullYear()
		) {
			ctx.addIssue({
				code: "custom",
				path: [...path, "annee_construction"],
				message:
					"L'année de construction ne peut pas être supérieure à l'année d'établissement du diagnostic.",
			});
		}
		if (
			value.annee_renovation &&
			value.annee_renovation < val.batiment.annee_construction
		) {
			ctx.addIssue({
				code: "custom",
				path: [...path, "annee_renovation"],
				message:
					"L'année de rénovation ne peut pas être inférieure à l'année de construction du bâtiment.",
			});
		}
		if (
			value.annee_renovation &&
			value.annee_renovation > new Date(val.date_etablissement).getFullYear()
		) {
			ctx.addIssue({
				code: "custom",
				path: [...path, "annee_renovation"],
				message:
					"L'année de rénovation ne peut pas être supérieure à l'année d'établissement du diagnostic.",
			});
		}
	}
	function checkAnneeInstallation(
		value:
			| Baie
			| Porte
			| EmetteurChauffage
			| GenerateurChauffage
			| GenerateurEcs
			| GenerateurRefroidissement
			| InstallationVentilation,
		path: (string | number)[],
	): void {
		if (
			value.annee_installation &&
			value.annee_installation < val.batiment.annee_construction
		) {
			ctx.addIssue({
				code: "custom",
				path: [...path, "annee_installation"],
				message:
					"L'année d'installation ne peut pas être inférieure à l'année de construction du bâtiment.",
			});
		}
		if (
			value.annee_installation &&
			value.annee_installation > new Date(val.date_etablissement).getFullYear()
		) {
			ctx.addIssue({
				code: "custom",
				path: [...path, "annee_installation"],
				message:
					"L'année d'installation ne peut pas être supérieure à l'année d'établissement du diagnostic.",
			});
		}
	}

	val.enveloppe.murs.forEach((item, index) =>
		checkAnneeConstructionRenovation(item, ["enveloppe", "murs", index]),
	);
	val.enveloppe.planchers_bas.forEach((item, index) =>
		checkAnneeConstructionRenovation(item, [
			"enveloppe",
			"planchers_bas",
			index,
		]),
	);
	val.enveloppe.planchers_hauts.forEach((item, index) =>
		checkAnneeConstructionRenovation(item, [
			"enveloppe",
			"planchers_hauts",
			index,
		]),
	);
	val.enveloppe.baies.forEach((item, index) =>
		checkAnneeInstallation(item, ["enveloppe", "baies", index]),
	);
	val.enveloppe.portes.forEach((item, index) =>
		checkAnneeInstallation(item, ["enveloppe", "portes", index]),
	);
	val.chauffage.generateurs.forEach((item, index) =>
		checkAnneeInstallation(item, ["chauffage", "generateurs", index]),
	);
	val.ecs.generateurs.forEach((item, index) =>
		checkAnneeInstallation(item, ["ecs", "generateurs", index]),
	);
	val.refroidissement.generateurs.forEach((item, index) =>
		checkAnneeInstallation(item, ["refroidissement", "generateurs", index]),
	);
	val.ventilation.installations.forEach((item, index) =>
		checkAnneeInstallation(item, ["ventilation", "installations", index]),
	);
};

export const Diagnostic = _Diagnostic.superRefine(refine);

export const DiagnosticInput = _Diagnostic
	.omit({
		id: true,
		date: true,
	})
	.transform((data) =>
		Diagnostic.parse({
			...data,
			id: uuidv4(),
			date: new Date().toISOString().split("T")[0],
		}),
	);

export const DiagnosticPerformance = _Diagnostic
	.extend({
		batiment: BatimentPerformance,
		enveloppe: EnveloppePerformance,
		chauffage: ChauffagePerformance,
		ecs: EcsPerformance,
		ventilation: VentilationPerformance,
		refroidissement: RefroidissementPerformance,
		production: ProductionPerformance,
		data: z.object({
			consommations: z.array(Consommation),
			zone_climatique: ZoneClimatique,
			tbase: z.number(),
			cef: z.number(),
			cep: z.number(),
			eges: z.number(),
			etiquette_energie: Etiquette,
			etiquette_climat: Etiquette,
			confort_ete: ConfortEte,
		}),
	})
	.superRefine(refine);

export type Diagnostic = z.infer<typeof Diagnostic>;
export type DiagnosticPerformance = z.infer<typeof DiagnosticPerformance>;
export type DiagnosticInput = z.input<typeof DiagnosticInput>;
