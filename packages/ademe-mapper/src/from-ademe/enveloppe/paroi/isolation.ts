import { enveloppe } from "@open-dpe-logement/models";
import { mapAnneeEtablissement } from "../../common.js";
import type { Input, ParoiOpaque } from "../types.js";
import { MappingError } from "../../errors.js";
import { mapAnneeConstruction } from "../../batiment/batiment.js";

const TypeIsolation = enveloppe.common.TypeIsolation;

type Props = {
	paroi: ParoiOpaque;
	input: Input;
};

export function mapIsolation(props: Props): enveloppe.common.Isolation {
	const value: enveloppe.common.IsolationBase = {
		etat: mapEtat(props.paroi),
		type: mapType(props.paroi),
		epaisseur: null,
		resistance_thermique: null,
		annee_installation: null,
	};

	if (
		enveloppe.common.isSansIsolation(value) ||
		enveloppe.common.isIsolationInconnue(value)
	) {
		value.type = null;
	}
	if (enveloppe.common.isIsolationConnue(value)) {
		value.epaisseur = mapEpaisseur(props.paroi);
		value.resistance_thermique = mapResistanceThermique(props.paroi);
		value.annee_installation = mapAnneeInstallation(props);
	}
	if (!enveloppe.common.isIsolation(value))
		throw new MappingError("isolation", props.paroi);

	return value;
}

export function mapEtat(
	props: Props["paroi"],
): enveloppe.common.Isolation["etat"] {
	switch (props.donnee_entree.enum_type_isolation_id) {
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
}

export function mapType(
	props: Props["paroi"],
): enveloppe.common.Isolation["type"] {
	switch (props.donnee_entree.enum_type_isolation_id) {
		case "1":
		case "2":
		case "9":
			return null;
		case "3":
			return TypeIsolation.enum.iti;
		case "4":
			return TypeIsolation.enum.ite;
		case "5":
			return TypeIsolation.enum.itr;
		case "6":
			return TypeIsolation.enum.iti_ite;
		case "7":
			return TypeIsolation.enum.itr_iti;
		case "8":
			return TypeIsolation.enum.itr_ite;
	}
}

export function mapEpaisseur(
	props: Props["paroi"],
): enveloppe.common.Isolation["epaisseur"] {
	return props.donnee_entree.epaisseur_isolation
		? props.donnee_entree.epaisseur_isolation * 10
		: null;
}

export function mapResistanceThermique(
	props: Props["paroi"],
): enveloppe.common.Isolation["resistance_thermique"] {
	return props.donnee_entree.resistance_isolation || null;
}

export function mapAnneeInstallation(
	props: Props,
): enveloppe.common.Isolation["annee_installation"] {
	const { input, paroi } = props;
	const annee_construction = mapAnneeConstruction(input);

	switch (paroi.donnee_entree.enum_periode_isolation_id) {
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
			return mapAnneeEtablissement(input);
		default:
			return null;
	}
}
