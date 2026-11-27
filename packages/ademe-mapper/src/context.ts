import type * as ademe from "@open-dpe-logement/ademe-schemas";
import { Methode } from "@open-dpe-logement/schemas/diagnostic";

export type Context = {
	data: Input;
	methode: Methode;
	annee_construction: number;
	annee_visite: number;

	installation_chauffage_collection(): InstallationChauffage[];
	emetteur_chauffage_collection(
		installation: InstallationChauffage,
	): EmetteurChauffage[];
	generateur_chauffage_collection(
		installation: InstallationChauffage,
	): GenerateurChauffage[];

	installation_ecs_collection(): InstallationEcs[];
	generateur_ecs_collection(installation: InstallationEcs): GenerateurEcs[];

	ventilation_collection(): Ventilation[];
	climatisation_collection(): Climatisation[];
	panneaux_pv_collection(): PanneauxPv[];
	logement_visite_collection(): LogementVisite[];

	ets_collection(): Ets[];
	ets_baie_collection(ets: Ets): BaieEts[];

	baie_vitree_collection(): BaieVitree[];
	masque_lointain_non_homogene_collection(
		baie: BaieVitree,
	): MasqueLointainNonHomogene[];

	porte_collection(): Porte[];
	mur_collection(): Mur[];
	plancher_bas_collection(): PlancherBas[];
	plancher_haut_collection(): PlancherHaut[];
	pont_thermique_collection(): PontThermique[];
};

export const createContext = (data: Input): Context => ({
	data,
	methode: mapMethode(data),
	annee_construction: mapAnneeConstruction(data),
	annee_visite: mapAnneeVisite(data),

	installation_chauffage_collection: () =>
		data.logement.installation_chauffage_collection.map((item, index) => ({
			...item,
			index,
		})),

	emetteur_chauffage_collection: (installation: InstallationChauffage) =>
		installation.emetteur_chauffage_collection.map((item, index) => ({
			...item,
			index,
		})),

	generateur_chauffage_collection: (installation: InstallationChauffage) =>
		installation.generateur_chauffage_collection.map((item, index) => ({
			...item,
			index,
		})),

	installation_ecs_collection: () =>
		data.logement.installation_ecs_collection.map((item, index) => ({
			...item,
			index,
		})),

	generateur_ecs_collection: (installation: InstallationEcs) =>
		installation.generateur_ecs_collection.map((item, index) => ({
			...item,
			index,
		})),

	ventilation_collection: () =>
		data.logement.ventilation_collection.map((item, index) => ({
			...item,
			index,
		})),

	climatisation_collection: () =>
		data.logement.climatisation_collection.map((item, index) => ({
			...item,
			index,
		})),

	panneaux_pv_collection: () =>
		(data.logement.production_elec_enr?.panneaux_pv_collection ?? []).map(
			(item, index) => ({
				...item,
				index,
			}),
		),

	logement_visite_collection: () =>
		"dpe_immeuble" in data && null != data.dpe_immeuble
			? data.dpe_immeuble.logement_visite_collection.map((item, index) => ({
					...item,
					index,
				}))
			: [],

	ets_collection: () =>
		data.logement.enveloppe.ets_collection.map((item, index) => ({
			...item,
			index,
		})),

	ets_baie_collection: (ets: Ets) =>
		ets.baie_ets_collection.map((item, index) => ({ ...item, index })),

	baie_vitree_collection: () =>
		data.logement.enveloppe.baie_vitree_collection.map((item, index) => ({
			...item,
			index,
		})),

	masque_lointain_non_homogene_collection: (baie: BaieVitree) =>
		(baie.donnee_entree.masque_lointain_non_homogene_collection ?? []).map(
			(item, index) => ({
				...item,
				index,
			}),
		),

	porte_collection: () =>
		data.logement.enveloppe.porte_collection.map((item, index) => ({
			...item,
			index,
		})),

	mur_collection: () =>
		data.logement.enveloppe.mur_collection.map((item, index) => ({
			...item,
			index,
		})),

	plancher_bas_collection: () =>
		data.logement.enveloppe.plancher_bas_collection.map((item, index) => ({
			...item,
			index,
		})),

	plancher_haut_collection: () =>
		data.logement.enveloppe.plancher_haut_collection.map((item, index) => ({
			...item,
			index,
		})),

	pont_thermique_collection: () =>
		data.logement.enveloppe.pont_thermique_collection.map((item, index) => ({
			...item,
			index,
		})),
});

export type Input = DPE | Audit;

export type DPE = ademe.dpe.DPE & { type: "dpe" };

export type Audit = ademe.audit.Audit & {
	type: "audit";
	logement: ademe.audit.Audit["logement_collection"][number];
};

type WithIndex<T> = T & { index: number };

export type GenerateurChauffage = WithIndex<
	ademe.dpe.GenerateurChauffage | ademe.audit.GenerateurChauffage
>;
export type EmetteurChauffage = WithIndex<
	ademe.dpe.EmetteurChauffage | ademe.audit.EmetteurChauffage
>;
export type InstallationChauffage = WithIndex<
	ademe.dpe.InstallationChauffage | ademe.audit.InstallationChauffage
>;
export type GenerateurEcs = WithIndex<
	ademe.dpe.GenerateurEcs | ademe.audit.GenerateurEcs
>;
export type InstallationEcs = WithIndex<
	ademe.dpe.InstallationEcs | ademe.audit.InstallationEcs
>;
export type Ventilation = WithIndex<
	ademe.dpe.Ventilation | ademe.audit.Ventilation
>;
export type Climatisation = WithIndex<
	ademe.dpe.Climatisation | ademe.audit.Climatisation
>;
export type PanneauxPv = WithIndex<
	ademe.dpe.PanneauxPv | ademe.audit.PanneauxPv
>;
export type LogementVisite = WithIndex<
	ademe.dpe.LogementVisite | ademe.audit.LogementVisite
>;
export type Porte = WithIndex<ademe.dpe.Porte | ademe.audit.Porte>;
export type BaieVitree = WithIndex<
	ademe.dpe.BaieVitree | ademe.audit.BaieVitree
>;
export type BaieVitreeDoubleFenetre =
	ademe.dpe.BaieVitreeDoubleFenetre | ademe.audit.BaieVitreeDoubleFenetre;

export type MasqueLointainNonHomogene = WithIndex<
	ademe.dpe.MasqueLointainNonHomogene | ademe.audit.MasqueLointainNonHomogene
>;
export type Ets = WithIndex<ademe.dpe.Ets | ademe.audit.Ets>;
export type BaieEts = WithIndex<ademe.dpe.BaieEts | ademe.audit.BaieEts>;
export type Mur = WithIndex<ademe.dpe.Mur | ademe.audit.Mur>;
export type PlancherBas = WithIndex<
	ademe.dpe.PlancherBas | ademe.audit.PlancherBas
>;
export type PlancherHaut = WithIndex<
	ademe.dpe.PlancherHaut | ademe.audit.PlancherHaut
>;
export type PontThermique = WithIndex<
	ademe.dpe.PontThermique | ademe.audit.PontThermique
>;

const mapMethode = ({ logement }: Input): Methode => {
	switch (
		logement.caracteristique_generale.enum_methode_application_dpe_log_id
	) {
		case "1":
		case "14":
		case "18":
			return Methode.maison;
		case "6":
		case "7":
		case "8":
		case "9":
		case "17":
		case "21":
		case "26":
		case "27":
		case "28":
		case "29":
		case "30":
			return Methode.immeuble;
		default:
			return Methode.appartement;
	}
};

const mapAnneeVisite = (data: Input): number => {
	switch (data.type) {
		case "dpe":
			return new Date(
				data.administratif.date_visite_diagnostiqueur,
			).getUTCFullYear();
		case "audit":
			return new Date(data.administratif.date_visite_auditeur).getUTCFullYear();
	}
};

const mapAnneeConstruction = (data: Input): number => {
	if (data.logement.caracteristique_generale.annee_construction) {
		return data.logement.caracteristique_generale.annee_construction;
	}
	switch (data.logement.caracteristique_generale.enum_periode_construction_id) {
		case "1":
			return 1947;
		case "2":
			return 1974;
		case "3":
			return 1977;
		case "4":
			return 1982;
		case "5":
			return 1988;
		case "6":
			return 2000;
		case "7":
			return 2005;
		case "8":
			return 2012;
		case "9":
			return 2021;
		case "10":
			return 2022;
	}
};
