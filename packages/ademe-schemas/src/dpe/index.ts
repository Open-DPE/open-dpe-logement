export type * as v2 from "./dpe.v2.js";
export type * as v22 from "./dpe.v2.2.js";
export type * as v23 from "./dpe.v2.3.js";
export type * as v24 from "./dpe.v2.4.js";
export type * as v25 from "./dpe.v2.5.js";
export type * as v26 from "./dpe.v2.6.js";

export {
	type DPE,
	type Logement,
	type Administratif,
	type Geolocalisation,
	type Adresse,
	type CaracteristiqueGenerale,
	type Meteo,
	type Enveloppe,
	type Mur,
	type PlancherBas,
	type PlancherHaut,
	type BaieVitree,
	type Porte,
	type Ets,
	type BaieEts,
	type PontThermique,
	type Ventilation,
	type Climatisation,
	type InstallationEcs,
	type GenerateurEcs,
	type InstallationChauffage,
	type GenerateurChauffage,
	type EmetteurChauffage,
	type ProductionElecEnr,
	type LogementVisite,
	isDPEv2,
	isDPEv22,
	isDPEv23,
	isDPEv24,
	isDPEv25,
	isDPEv26,
	parseDPE,
} from "./dpe.js";

// Types identiques dans toutes les versions
export type {
	BaieVitreeDoubleFenetre,
	Inertie,
	MasqueLointainNonHomogene,
	PanneauxPv,
} from "../common/common.js";
