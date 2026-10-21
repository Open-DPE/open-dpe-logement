import { enveloppe } from "@open-dpe-logement/schemas";
import { mapAnneeConstruction, mapAnneeEtablissement } from "../../common.js";
import type { Input, ParoiOpaque } from "../types.js";

type Props = {
	paroi: ParoiOpaque;
	input: Input;
};

export function mapIsolation(props: Props): enveloppe.common.Isolation {
	switch (mapEtat(props)) {
		case false:
			return mapSansIsolation();
		case null:
			return mapIsolationInconnue();
		case true: {
			const type = mapType(props);
			return type
				? mapIsolationConnue(props, type)
				: mapTypeIsolationInconnue();
		}
	}
}

function mapSansIsolation(): enveloppe.common.SansIsolation {
	return {
		etat: false,
		type: null,
		epaisseur: null,
		resistance_thermique: null,
		annee_installation: null,
	};
}

function mapIsolationInconnue(): enveloppe.common.IsolationInconnue {
	return {
		etat: null,
		type: null,
		epaisseur: null,
		resistance_thermique: null,
		annee_installation: null,
	};
}

function mapTypeIsolationInconnue(): enveloppe.common.TypeIsolationInconnue {
	return {
		etat: true,
		type: null,
		epaisseur: null,
		resistance_thermique: null,
		annee_installation: null,
	};
}

function mapIsolationConnue(
	props: Props,
	type: enveloppe.common.TypeIsolation,
): enveloppe.common.Isolation {
	const { paroi } = props;
	return {
		etat: true,
		type,
		epaisseur: paroi.donnee_entree.epaisseur_isolation
			? paroi.donnee_entree.epaisseur_isolation * 10
			: null,
		resistance_thermique: paroi.donnee_entree.resistance_isolation || null,
		annee_installation: mapAnneeInstallation(props),
	};
}

function mapEtat(props: Props): boolean | null {
	switch (props.paroi.donnee_entree.enum_type_isolation_id) {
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

function mapType(props: Props): enveloppe.common.TypeIsolation | null {
	switch (props.paroi.donnee_entree.enum_type_isolation_id) {
		case "1":
		case "2":
		case "9":
			return null;
		case "3":
			return enveloppe.common.TypeIsolation.enum.iti;
		case "4":
			return enveloppe.common.TypeIsolation.enum.ite;
		case "5":
			return enveloppe.common.TypeIsolation.enum.itr;
		case "6":
			return enveloppe.common.TypeIsolation.enum.iti_ite;
		case "7":
			return enveloppe.common.TypeIsolation.enum.itr_iti;
		case "8":
			return enveloppe.common.TypeIsolation.enum.itr_ite;
	}
}

function mapAnneeInstallation(props: Props): number | null {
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
