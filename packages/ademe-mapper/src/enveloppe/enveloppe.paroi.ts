import {
	createReference,
	createReferenceIntrouvable,
	findReference,
} from "../utils.js";
import type {
	Context,
	Mur,
	PlancherBas,
	PlancherHaut,
	BaieVitree,
	BaieVitreeDoubleFenetre,
	Porte,
} from "../context.js";

import { mapReferenceEts } from "./enveloppe.espace-tampon-solarise.js";

import {
	type PositionDto,
	type IsolationDto,
	Inertie,
	Mitoyennete,
	TypeIsolation,
	TypeParoi,
	TypePose,
} from "@open-dpe-logement/schemas/enveloppe/paroi";

type ParoiOpaqueValue = Mur | PlancherBas | PlancherHaut;

/**
 * Paroi et son type (`kind`, préfixe de sa référence). Type non discriminé :
 * aucune règle ne dépend de la correspondance entre `kind` et `value`, ce
 * qui permet de déstructurer l'entrée puis de la transmettre.
 */
export type ParoiInput = {
	kind: TypeParoi;
	value: ParoiOpaqueValue | BaieVitree | Porte;
	ctx: Context;
};

type ParoiOpaqueInput = {
	kind: Extract<
		TypeParoi,
		| typeof TypeParoi.mur
		| typeof TypeParoi.plancher_bas
		| typeof TypeParoi.plancher_haut
	>;
	value: ParoiOpaqueValue;
	ctx: Context;
};

export type Paroi = Omit<ParoiInput, "ctx">;

/**
 * Les cas explicites (local non accessible, adjacences hors local non chauffé)
 * priment sur `reference_lnc` : certains XML renseignent une référence de
 * local pour une paroi donnant sur un local non accessible.
 */
export const mapMitoyennete = ({ value }: ParoiInput): Mitoyennete => {
	switch (value.donnee_entree.enum_cfg_isolation_lnc_id) {
		case "1":
			return Mitoyennete.local_non_accessible;
	}
	switch (value.donnee_entree.enum_type_adjacence_id) {
		case "1":
			return Mitoyennete.exterieur;
		case "2":
			return Mitoyennete.enterre;
		case "3":
			return Mitoyennete.vide_sanitaire;
		case "4":
			return Mitoyennete.local_non_residentiel;
		case "5":
			return Mitoyennete.terre_plein;
		case "6":
			return Mitoyennete.sous_sol_non_chauffe;
		case "7":
			return Mitoyennete.local_non_accessible;
		case "20":
			return Mitoyennete.local_non_residentiel;
		case "22":
			return Mitoyennete.local_residentiel;
		default:
			return Mitoyennete.local_non_chauffe;
	}
};

export const mapPositionParoi = ({
	value,
	ctx,
	kind,
}: ParoiInput): PositionDto => {
	const mitoyennete = mapMitoyennete({ value, ctx, kind });
	switch (mitoyennete) {
		case Mitoyennete.local_non_chauffe:
			return {
				mitoyennete,
				reference_local_non_chauffe: mapReferenceLocalNonChauffe({
					value,
					ctx,
					kind,
				}),
			};
		default:
			return {
				mitoyennete,
				reference_local_non_chauffe: null,
			};
	}
};

export const mapReferenceParoi = ({ value, kind }: ParoiInput): string =>
	createReference(kind, value.index, value.donnee_entree.reference);

const mapReferenceLocalNonChauffe = ({
	kind,
	value,
	ctx,
}: ParoiInput): string => {
	// Cas des espaces tampons solarisés
	if (value.donnee_entree.enum_type_adjacence_id === "10") {
		const { reference_lnc } = value.donnee_entree;
		// 1. Recherche de correspondance des espaces tampons solarisés
		const ets = findReference(
			[reference_lnc],
			ctx.ets_collection(),
			(item) => item.donnee_entree.reference,
		);
		if (ets) return mapReferenceEts({ value: ets, ctx: ctx });
		if (ctx.ets_collection().length === 1) {
			const ets = ctx.ets_collection()[0];
			if (ets) return mapReferenceEts({ value: ets, ctx: ctx });
		}
		// Espace tampon solarisé non identifiable (référence absente ou
		// inconnue, plusieurs ETS) : donnée source incompatible.
		return createReferenceIntrouvable(reference_lnc);
	}
	// Autres locaux non chauffés -> reconstitution par paroi
	return mapReferenceParoi({ kind, value, ctx });
};

export const mapIsolationParoi = ({
	value,
	ctx,
	kind,
}: ParoiOpaqueInput): IsolationDto => {
	switch (mapEtatIsolation(value)) {
		case false:
			return { etat: false };
		case null:
			return { etat: null };
		case true:
			return {
				etat: true,
				type: mapTypeIsolation(value),
				epaisseur: value.donnee_entree.epaisseur_isolation
					? value.donnee_entree.epaisseur_isolation * 10
					: null,
				resistance_thermique: value.donnee_entree.resistance_isolation || null,
				annee_installation: mapAnneeInstallationIsolation({
					value,
					ctx,
					kind,
				}),
			};
	}
};

export const mapInertieParoi = (value: ParoiOpaqueValue): Inertie | null => {
	if (
		!("paroi_lourde" in value.donnee_entree) ||
		null == value.donnee_entree.paroi_lourde
	)
		return null;

	return value.donnee_entree.paroi_lourde ? Inertie.lourde : Inertie.legere;
};

/** Pose au nu intérieur à défaut d'information. */
export const mapTypePoseParoi = (
	value: BaieVitree | BaieVitreeDoubleFenetre | Porte,
): TypePose => {
	switch (value.donnee_entree.enum_type_pose_id) {
		case "1":
			return TypePose.nu_exterieur;
		case "3":
			return TypePose.tunnel;
		default:
			return TypePose.nu_interieur;
	}
};

const mapEtatIsolation = (value: ParoiOpaqueValue): boolean | null => {
	switch (value.donnee_entree.enum_type_isolation_id) {
		case "1":
			return null;
		case "2":
			return false;
		case "3":
		case "4":
		case "5":
		case "6":
		case "7":
		case "8":
		case "9":
			return true;
	}
};

const mapTypeIsolation = (value: ParoiOpaqueValue): TypeIsolation | null => {
	switch (value.donnee_entree.enum_type_isolation_id) {
		case "1":
		case "2":
		case "9":
			return null;
		case "3":
			return TypeIsolation.iti;
		case "4":
			return TypeIsolation.ite;
		case "5":
			return TypeIsolation.itr;
		case "6":
			return TypeIsolation.iti_ite;
		case "7":
			return TypeIsolation.itr_iti;
		case "8":
			return TypeIsolation.itr_ite;
	}
};

const mapAnneeInstallationIsolation = ({
	value,
	ctx,
}: ParoiOpaqueInput): number | null => {
	const { annee_construction, annee_visite } = ctx;

	switch (value.donnee_entree.enum_periode_isolation_id) {
		case "1":
			return Math.max(annee_construction, 1947);
		case "2":
			return Math.max(annee_construction, 1974);
		case "3":
			return Math.max(annee_construction, 1977);
		case "4":
			return Math.max(annee_construction, 1982);
		case "5":
			return Math.max(annee_construction, 1988);
		case "6":
			return Math.max(annee_construction, 2000);
		case "7":
			return Math.max(annee_construction, 2005);
		case "8":
			return Math.max(annee_construction, 2012);
		case "9":
			return Math.max(annee_construction, 2021);
		case "10":
			return annee_visite;
		default:
			return null;
	}
};
