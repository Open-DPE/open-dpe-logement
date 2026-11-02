import * as baie from "./enveloppe.baie.js";
import * as localNonChauffe from "./enveloppe.local-non-chauffe.js";
import * as masque from "./enveloppe.masque.js";
import * as mur from "./enveloppe.mur.js";
import * as paroi from "./enveloppe.paroi.js";
import * as plancherBas from "./enveloppe.plancher-bas.js";
import * as plancherHaut from "./enveloppe.plancher-haut.js";
import * as pontThermique from "./enveloppe.pont-thermique.js";

export type { Enveloppe } from "./enveloppe.js";

export {
	type TypeBaie,
	type TypeFermeture,
	type NatureLameAir,
	type TypeSurvitrage,
	type Baie,
	type BaieBriqueVerre,
	type BaiePolycarbonate,
	type BaieFenetre,
	isBaieBriqueVerre,
	isBaiePolycarbonate,
	isBaieFenetre,
} from "./enveloppe.baie.js";

export type { Baie as BaieLocalNonChauffe } from "./enveloppe.local-non-chauffe.baie.js";

export type { Paroi as ParoiLocalNonChauffe } from "./enveloppe.local-non-chauffe.paroi.js";

export {
	type TypeLocalNonChauffe,
	type LocalNonChauffe,
	type EspaceTamponSolarise,
	type AutreLocalNonChauffe,
	isEspaceTamponSolarise,
	isAutreLocalNonChauffe,
} from "./enveloppe.local-non-chauffe.js";

export {
	type TypeMasque,
	type SecteurMasque,
	type Masque,
	type MasqueLointain,
	type MasqueProche,
	type MasqueLointainHomogene,
	type MasqueLointainNonHomogene,
	type MasqueProcheParoiLaterale,
	type MasqueProcheFondBalconOuLoggias,
	type MasqueProcheBalconOuAuvent,
	isMasqueLointain,
	isMasqueLointainHomogene,
	isMasqueLointainNonHomogene,
	isMasqueProche,
	isMasqueProcheParoiLaterale,
	isMasqueProcheFondBalconOuLoggias,
	isMasqueProcheBalconOuAuvent,
} from "./enveloppe.masque.js";

export type { MateriauMur, Doublage, Mur } from "./enveloppe.mur.js";

export type { Niveau } from "./enveloppe.niveau.js";

export type {
	Mitoyennete,
	TypePose,
	TypeIsolation,
	Inertie,
	Orientation,
	MateriauMenuiserie,
	TypeVitrage,
} from "./enveloppe.paroi.js";

export type { TypePlancherBas, PlancherBas } from "./enveloppe.plancher-bas.js";

export type {
	ConfigurationPlancherHaut,
	TypePlancherHaut,
	PlancherHaut,
} from "./enveloppe.plancher-haut.js";

export {
	type TypePontThermique,
	type PontThermique,
	type PontThermiquePlancherBasMur,
	type PontThermiquePlancherHautMur,
	type PontThermiqueBaieMur,
	type PontThermiquePorteMur,
	type PontThermiqueRefendMur,
	type PontThermiquePlancherIntermediaireMur,
	isPontThermiquePlancherBasMur,
	isPontThermiquePlancherHautMur,
	isPontThermiqueBaieMur,
	isPontThermiquePorteMur,
	isPontThermiqueRefendMur,
	isPontThermiquePlancherIntermediaireMur,
} from "./enveloppe.pont-thermique.js";

export { type Porte } from "./enveloppe.porte.js";

export const enums = {
	mitoyennete: paroi.Mitoyennete.enum,
	type_pose: paroi.TypePose.enum,
	type_isolation: paroi.TypeIsolation.enum,
	inertie: paroi.Inertie.enum,
	orientation: paroi.Orientation.enum,
	materiau_menuiserie: paroi.MateriauMenuiserie.enum,
	type_vitrage: paroi.TypeVitrage.enum,
	type_baie: baie.TypeBaie.enum,
	type_fermeture: baie.TypeFermeture.enum,
	nature_lame_air: baie.NatureLameAir.enum,
	type_survitrage: baie.TypeSurvitrage.enum,
	type_local_non_chauffe: localNonChauffe.TypeLocalNonChauffe.enum,
	type_masque: masque.TypeMasque.enum,
	secteur_masque: masque.SecteurMasque.enum,
	materiau_mur: mur.MateriauMur.enum,
	doublage: mur.Doublage.enum,
	type_plancher_bas: plancherBas.TypePlancherBas.enum,
	type_plancher_haut: plancherHaut.TypePlancherHaut.enum,
	configuration_plancher_haut: plancherHaut.ConfigurationPlancherHaut.enum,
	type_pont_thermique: pontThermique.TypePontThermique.enum,
};
